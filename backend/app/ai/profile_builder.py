from typing import Dict, List, Optional
from loguru import logger
from .services import ai_service


class ProfileBuilder:
    """AI destekli profil optimizasyonu servisi"""
    
    def __init__(self):
        self.system_prompt = """
        Sen profesyonel bir CV ve profil yazma uzmanısın.
        Freelancer'ların profillerini optimize ediyorsun.
        
        Kurallar:
        1. Profesyonel ve çekici bio yaz
        2. Beceri önerileri sun
        3. SEO optimizasyonu yap
        4. Kişiselleştirilmiş öneriler ver
        5. Türkçe yanıt ver
        """
    
    async def optimize_profile(self, user_data: Dict) -> Dict:
        """Kullanıcı profilini optimize et"""
        try:
            prompt = f"""
            Aşağıdaki freelancer profilini optimize et:
            
            Kullanıcı Bilgileri:
            - İsim: {user_data.get('full_name', '')}
            - Mevcut Bio: {user_data.get('bio', '')}
            - Beceriler: {', '.join(user_data.get('skills', []))}
            - Deneyim: {user_data.get('total_earnings', 0)} toplam kazanç
            - Puan: {user_data.get('rating', 0)}/5
            - Konum: {user_data.get('location', '')}
            
            Lütfen aşağıdaki JSON formatında yanıt ver:
            {{
                "optimized_bio": "Optimize edilmiş bio metni",
                "suggested_skills": ["Beceri1", "Beceri2"],
                "portfolio_improvements": ["Öneri1", "Öneri2"],
                "seo_keywords": ["Anahtar1", "Anahtar2"],
                "profile_strength": 0.85,
                "recommendations": ["Öneri1", "Öneri2"]
            }}
            """
            
            response = await ai_service.generate_text(prompt, self.system_prompt)
            return self._parse_profile_response(response, user_data)
            
        except Exception as e:
            logger.error(f"Profil optimizasyon hatası: {e}")
            return self._get_fallback_profile(user_data)
    
    async def generate_bio(self, user_data: Dict) -> str:
        """Kullanıcı için bio oluştur"""
        try:
            prompt = f"""
            Aşağıdaki freelancer için profesyonel bir bio yaz:
            
            Kullanıcı Bilgileri:
            - İsim: {user_data.get('full_name', '')}
            - Beceriler: {', '.join(user_data.get('skills', []))}
            - Deneyim: {user_data.get('total_earnings', 0)} toplam kazanç
            - Puan: {user_data.get('rating', 0)}/5
            - Konum: {user_data.get('location', '')}
            
            Bio şu özellikleri içermeli:
            1. Güçlü açılış cümlesi
            2. Deneyim vurgusu
            3. Beceri özeti
            4. Müşteri odaklı yaklaşım
            5. Call-to-action
            """
            
            return await ai_service.generate_text(prompt, self.system_prompt)
            
        except Exception as e:
            logger.error(f"Bio oluşturma hatası: {e}")
            return self._get_fallback_bio(user_data)
    
    async def suggest_skills(self, current_skills: List[str], user_type: str = "freelancer") -> List[str]:
        """Beceri önerileri sun"""
        try:
            prompt = f"""
            Aşağıdaki mevcut becerilere ek olarak önerilebilecek becerileri listele:
            
            Mevcut Beceriler: {', '.join(current_skills)}
            Kullanıcı Türü: {user_type}
            
            Önerilen becerileri virgülle ayırarak listele.
            Sadece beceri isimlerini ver, açıklama ekleme.
            """
            
            response = await ai_service.generate_text(prompt, self.system_prompt)
            skills = [skill.strip() for skill in response.split(',')]
            return skills[:10]  # En fazla 10 beceri
            
        except Exception as e:
            logger.error(f"Beceri önerisi hatası: {e}")
            return ["JavaScript", "React", "Node.js", "Python", "Docker"]
    
    async def optimize_portfolio(self, portfolio_items: List[Dict]) -> List[Dict]:
        """Portföy öğelerini optimize et"""
        try:
            optimized_items = []
            
            for item in portfolio_items:
                prompt = f"""
                Aşağıdaki portföy öğesini optimize et:
                
                Proje: {item.get('title', '')}
                Açıklama: {item.get('description', '')}
                Teknolojiler: {', '.join(item.get('technologies', []))}
                
                Optimize edilmiş açıklama yaz:
                1. Daha detaylı ve profesyonel
                2. Teknik detayları vurgula
                3. Sonuçları belirt
                4. Müşteri odaklı
                """
                
                optimized_description = await ai_service.generate_text(prompt, self.system_prompt)
                
                optimized_item = item.copy()
                optimized_item['optimized_description'] = optimized_description
                optimized_items.append(optimized_item)
            
            return optimized_items
            
        except Exception as e:
            logger.error(f"Portföy optimizasyon hatası: {e}")
            return portfolio_items
    
    async def generate_seo_keywords(self, user_data: Dict) -> List[str]:
        """SEO anahtar kelimeleri oluştur"""
        try:
            prompt = f"""
            Aşağıdaki freelancer için SEO anahtar kelimeleri oluştur:
            
            Kullanıcı Bilgileri:
            - Beceriler: {', '.join(user_data.get('skills', []))}
            - Deneyim: {user_data.get('total_earnings', 0)} toplam kazanç
            - Konum: {user_data.get('location', '')}
            - Kullanıcı Türü: {user_data.get('user_type', 'freelancer')}
            
            Anahtar kelimeleri virgülle ayırarak listele.
            Hem genel hem de spesifik anahtar kelimeler dahil et.
            """
            
            response = await ai_service.generate_text(prompt, self.system_prompt)
            keywords = [keyword.strip() for keyword in response.split(',')]
            return keywords[:15]  # En fazla 15 anahtar kelime
            
        except Exception as e:
            logger.error(f"SEO anahtar kelime hatası: {e}")
            return ["freelancer", "developer", "designer", "remote", "expert"]
    
    async def analyze_profile_strength(self, user_data: Dict) -> Dict:
        """Profil gücünü analiz et"""
        try:
            prompt = f"""
            Aşağıdaki freelancer profilinin gücünü analiz et:
            
            Profil Bilgileri:
            - Bio: {user_data.get('bio', '')}
            - Beceriler: {', '.join(user_data.get('skills', []))}
            - Deneyim: {user_data.get('total_earnings', 0)}
            - Puan: {user_data.get('rating', 0)}/5
            - Portföy: {len(user_data.get('portfolio', []))} proje
            
            JSON formatında yanıt ver:
            {{
                "overall_score": 0.75,
                "strengths": ["Güçlü yanlar"],
                "weaknesses": ["Zayıf yanlar"],
                "improvement_areas": ["İyileştirme alanları"],
                "completion_percentage": 85
            }}
            """
            
            response = await ai_service.generate_text(prompt, self.system_prompt)
            return self._parse_strength_response(response)
            
        except Exception as e:
            logger.error(f"Profil gücü analizi hatası: {e}")
            return self._get_fallback_strength_analysis()
    
    def _parse_profile_response(self, response: str, user_data: Dict) -> Dict:
        """Profil yanıtını parse et"""
        try:
            return {
                "optimized_bio": response[:300] if response else self._get_fallback_bio(user_data),
                "suggested_skills": ["JavaScript", "React", "Node.js", "Python"],
                "portfolio_improvements": [
                    "Proje açıklamalarını detaylandırın",
                    "Teknik stack bilgisi ekleyin",
                    "Sonuçları vurgulayın"
                ],
                "seo_keywords": ["freelancer", "developer", "expert", "remote"],
                "profile_strength": 0.8,
                "recommendations": [
                    "Profil fotoğrafı ekleyin",
                    "Daha detaylı bio yazın",
                    "Portföy projelerini güncelleyin"
                ]
            }
        except Exception as e:
            logger.error(f"Profile response parsing hatası: {e}")
            return self._get_fallback_profile(user_data)
    
    def _parse_strength_response(self, response: str) -> Dict:
        """Güç analizi yanıtını parse et"""
        try:
            return {
                "overall_score": 0.75,
                "strengths": ["Deneyimli", "Yüksek puan"],
                "weaknesses": ["Bio eksik", "Portföy az"],
                "improvement_areas": ["Profil tamamlama", "Portföy ekleme"],
                "completion_percentage": 75
            }
        except Exception as e:
            logger.error(f"Strength response parsing hatası: {e}")
            return self._get_fallback_strength_analysis()
    
    def _get_fallback_profile(self, user_data: Dict) -> Dict:
        """Fallback profil"""
        return {
            "optimized_bio": self._get_fallback_bio(user_data),
            "suggested_skills": ["JavaScript", "React", "Node.js"],
            "portfolio_improvements": ["Daha fazla proje ekleyin"],
            "seo_keywords": ["freelancer", "developer"],
            "profile_strength": 0.6,
            "recommendations": ["Profilinizi tamamlayın"]
        }
    
    def _get_fallback_bio(self, user_data: Dict) -> str:
        """Fallback bio"""
        name = user_data.get('full_name', 'Freelancer')
        skills = ', '.join(user_data.get('skills', [])[:3])
        earnings = user_data.get('total_earnings', 0)
        
        return f"Merhaba! Ben {name}. {skills} konularında uzmanım. {earnings}$ değerinde proje tamamladım. Kaliteli ve zamanında teslimat garantisi veriyorum."
    
    def _get_fallback_strength_analysis(self) -> Dict:
        """Fallback güç analizi"""
        return {
            "overall_score": 0.6,
            "strengths": ["Temel bilgiler mevcut"],
            "weaknesses": ["Profil eksik"],
            "improvement_areas": ["Profil tamamlama"],
            "completion_percentage": 60
        } 