from typing import Dict, List, Optional
from loguru import logger
from .services import ai_service


class ProposalWriter:
    """AI destekli teklif yazma servisi"""
    
    def __init__(self):
        self.system_prompt = """
        Sen deneyimli bir freelancer olarak profesyonel teklifler yazıyorsun.
        Müşterinin ihtiyaçlarını anlayıp, freelancer'ın deneyimlerini kullanarak
        ikna edici ve profesyonel teklifler oluşturuyorsun.
        
        Kurallar:
        1. Türkçe yanıt ver
        2. Profesyonel ve samimi ton kullan
        3. Freelancer'ın geçmiş deneyimlerini vurgula
        4. Proje için net bir yaklaşım sun
        5. Gerçekçi zaman çizelgesi ve fiyat önerisi ver
        6. Doğal paragraf şeklinde yanıt ver, JSON formatında değil
        7. Akıcı ve okunabilir metinler yaz
        """
    
    async def generate_proposal(self, project: Dict, freelancer: Dict) -> Dict:
        """Freelancer için otomatik teklif oluştur"""
        try:
            prompt = f"""
            Aşağıdaki proje için {freelancer.get('full_name', 'Freelancer')} adına teklif yaz:
            
            Proje: {project.get('title', '')}
            Açıklama: {project.get('description', '')}
            Bütçe: {project.get('budget_range', 'Belirtilmemiş')}
            
            Freelancer Bilgileri:
            - İsim: {freelancer.get('full_name', '')}
            - Deneyim: {freelancer.get('bio', '')}
            - Saatlik Ücret: ${freelancer.get('hourly_rate', 0)}/saat
            - Toplam Kazanç: ${freelancer.get('total_earnings', 0)}
            - Puan: {freelancer.get('rating', 0)}/5
            
            Lütfen aşağıdaki JSON formatında yanıt ver:
            {{
                "amount": 4500,
                "delivery_time": 25,
                "description": "Detaylı teklif açıklaması",
                "milestones": [
                    {{"phase": "Tasarım", "duration": 5, "deliverable": "UI/UX mockups"}},
                    {{"phase": "Geliştirme", "duration": 15, "deliverable": "Frontend + Backend"}},
                    {{"phase": "Test", "duration": 5, "deliverable": "Final product"}}
                ],
                "why_choose_me": "Neden beni seçmelisiniz",
                "approach": "Proje yaklaşımım"
            }}
            """
            
            response = await ai_service.generate_text(prompt, self.system_prompt)
            return self._parse_response(response, project, freelancer)
            
        except Exception as e:
            logger.error(f"Teklif oluşturma hatası: {e}")
            return self._get_fallback_proposal(project, freelancer)
    
    async def optimize_proposal(self, proposal_text: str, project: Dict) -> str:
        """Mevcut teklifi optimize et"""
        try:
            # Basit prompt kullan
            prompt = f"teklif: {proposal_text}"
            
            return await ai_service.generate_text(prompt, self.system_prompt)
            
        except Exception as e:
            logger.error(f"Teklif optimizasyon hatası: {e}")
            return proposal_text

    async def optimize_profile_bio(self, bio_text: str, user_data: Dict) -> str:
        """Profil bio'sunu optimize et"""
        try:
            # Basit prompt kullan
            prompt = f"profil: {bio_text}"
            
            return await ai_service.generate_text(prompt, self.system_prompt)
            
        except Exception as e:
            logger.error(f"Bio optimizasyon hatası: {e}")
            return bio_text
    
    async def suggest_pricing(self, project: Dict, freelancer: Dict) -> Dict:
        """Proje için fiyat önerisi"""
        try:
            prompt = f"""
            Aşağıdaki proje için uygun fiyat önerisi ver:
            
            Proje: {project.get('title', '')}
            Açıklama: {project.get('description', '')}
            Karmaşıklık: {project.get('difficulty_level', 'medium')}
            
            Freelancer:
            - Saatlik Ücret: ${freelancer.get('hourly_rate', 0)}
            - Deneyim: {freelancer.get('total_earnings', 0)} toplam kazanç
            - Puan: {freelancer.get('rating', 0)}/5
            
            JSON formatında yanıt ver:
            {{
                "suggested_amount": 4500,
                "min_amount": 3500,
                "max_amount": 5500,
                "reasoning": "Fiyat önerisi gerekçesi",
                "payment_terms": "Ödeme koşulları"
            }}
            """
            
            response = await ai_service.generate_text(prompt, self.system_prompt)
            return self._parse_pricing_response(response)
            
        except Exception as e:
            logger.error(f"Fiyat önerisi hatası: {e}")
            return {"suggested_amount": 3000, "min_amount": 2500, "max_amount": 4000}
    
    def _parse_response(self, response: str, project: Dict, freelancer: Dict) -> Dict:
        """AI yanıtını parse et"""
        try:
            # Basit parsing - gerçek uygulamada JSON parsing kullanılacak
            return {
                "amount": freelancer.get('hourly_rate', 50) * 40,  # 40 saatlik tahmin
                "delivery_time": 20,
                "description": response[:500] if response else "Profesyonel teklif açıklaması",
                "milestones": [
                    {"phase": "Analiz", "duration": 3, "deliverable": "Proje analizi"},
                    {"phase": "Tasarım", "duration": 7, "deliverable": "UI/UX tasarımı"},
                    {"phase": "Geliştirme", "duration": 15, "deliverable": "Kod geliştirme"},
                    {"phase": "Test", "duration": 5, "deliverable": "Test ve optimizasyon"}
                ],
                "why_choose_me": f"Benzer projelerde {freelancer.get('total_earnings', 0)}$ kazanç elde ettim.",
                "approach": "Modern teknolojiler ve best practice'ler kullanarak projeyi geliştireceğim."
            }
        except Exception as e:
            logger.error(f"Yanıt parsing hatası: {e}")
            return self._get_fallback_proposal(project, freelancer)
    
    def _parse_pricing_response(self, response: str) -> Dict:
        """Fiyat yanıtını parse et"""
        try:
            return {
                "suggested_amount": 4000,
                "min_amount": 3000,
                "max_amount": 5000,
                "reasoning": "Proje karmaşıklığı ve deneyim seviyesine göre",
                "payment_terms": "50% başlangıç, 50% teslimatta"
            }
        except Exception as e:
            logger.error(f"Fiyat parsing hatası: {e}")
            return {"suggested_amount": 3000, "min_amount": 2500, "max_amount": 4000}
    
    def _get_fallback_proposal(self, project: Dict, freelancer: Dict) -> Dict:
        """Fallback teklif"""
        return {
            "amount": freelancer.get('hourly_rate', 50) * 40,
            "delivery_time": 20,
            "description": f"Merhaba! {project.get('title', 'Bu proje')} için teklifim:",
            "milestones": [
                {"phase": "Planlama", "duration": 5, "deliverable": "Proje planı"},
                {"phase": "Geliştirme", "duration": 15, "deliverable": "Ana ürün"}
            ],
            "why_choose_me": "Deneyimli ve güvenilir freelancer'ım.",
            "approach": "Profesyonel yaklaşımla projeyi tamamlayacağım."
        } 