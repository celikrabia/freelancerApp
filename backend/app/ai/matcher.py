from typing import Dict, List, Optional
from loguru import logger
from .services import ai_service


class FreelancerMatcher:
    """AI destekli freelancer eşleştirme servisi"""
    
    def __init__(self):
        self.system_prompt = """
        Sen profesyonel bir iş eşleştirme uzmanısın.
        Projeler ile en uygun freelancer'ları eşleştiriyorsun.
        
        Kurallar:
        1. Proje gereksinimleri ile freelancer becerilerini karşılaştır
        2. Deneyim seviyesini değerlendir
        3. Fiyat uyumluluğunu kontrol et
        4. Müsaitlik durumunu göz önünde bulundur
        5. Benzerlik skorunu 0-1 arasında hesapla
        """
    
    async def find_matches(self, project: Dict, freelancers: List[Dict], limit: int = 10) -> List[Dict]:
        """Proje için en uygun freelancer'ları bul"""
        try:
            matches = []
            
            for freelancer in freelancers:
                similarity_score = await self._calculate_similarity(project, freelancer)
                
                if similarity_score >= 0.3:  # Minimum eşleşme skoru
                    match_info = {
                        "freelancer": freelancer,
                        "similarity_score": similarity_score,
                        "match_reasons": await self._get_match_reasons(project, freelancer),
                        "availability": self._check_availability(freelancer),
                        "hourly_rate": freelancer.get('hourly_rate', 0),
                        "estimated_cost": self._estimate_cost(project, freelancer)
                    }
                    matches.append(match_info)
            
            # Benzerlik skoruna göre sırala
            matches.sort(key=lambda x: x['similarity_score'], reverse=True)
            
            return matches[:limit]
            
        except Exception as e:
            logger.error(f"Eşleştirme hatası: {e}")
            return []
    
    async def _calculate_similarity(self, project: Dict, freelancer: Dict) -> float:
        """Proje ile freelancer arasındaki benzerliği hesapla"""
        try:
            # Proje ve freelancer metinlerini birleştir
            project_text = f"{project.get('title', '')} {project.get('description', '')}"
            freelancer_text = f"{freelancer.get('bio', '')} {' '.join(freelancer.get('skills', []))}"
            
            # Embedding'leri oluştur
            project_embedding = await ai_service.generate_embedding(project_text)
            freelancer_embedding = await ai_service.generate_embedding(freelancer_text)
            
            if not project_embedding or not freelancer_embedding:
                return self._calculate_basic_similarity(project, freelancer)
            
            # Cosine similarity hesapla
            similarity = self._cosine_similarity(project_embedding, freelancer_embedding)
            
            # Ek faktörleri uygula
            similarity = self._apply_additional_factors(similarity, project, freelancer)
            
            return max(0.0, min(1.0, similarity))
            
        except Exception as e:
            logger.error(f"Benzerlik hesaplama hatası: {e}")
            return self._calculate_basic_similarity(project, freelancer)
    
    def _calculate_basic_similarity(self, project: Dict, freelancer: Dict) -> float:
        """Temel benzerlik hesaplama (embedding olmadığında)"""
        score = 0.0
        
        # Beceri eşleşmesi
        project_skills = set(project.get('required_skills', []))
        freelancer_skills = set(freelancer.get('skills', []))
        
        if project_skills and freelancer_skills:
            skill_match = len(project_skills.intersection(freelancer_skills)) / len(project_skills)
            score += skill_match * 0.4
        
        # Deneyim seviyesi
        experience_score = min(freelancer.get('total_earnings', 0) / 10000, 1.0)
        score += experience_score * 0.3
        
        # Puan
        rating_score = freelancer.get('rating', 0) / 5.0
        score += rating_score * 0.2
        
        # Fiyat uyumluluğu
        budget_match = self._check_budget_compatibility(project, freelancer)
        score += budget_match * 0.1
        
        return score
    
    def _cosine_similarity(self, vec1: List[float], vec2: List[float]) -> float:
        """Cosine similarity hesapla"""
        if len(vec1) != len(vec2):
            return 0.0
        
        dot_product = sum(a * b for a, b in zip(vec1, vec2))
        magnitude1 = sum(a * a for a in vec1) ** 0.5
        magnitude2 = sum(b * b for b in vec2) ** 0.5
        
        if magnitude1 == 0 or magnitude2 == 0:
            return 0.0
        
        return dot_product / (magnitude1 * magnitude2)
    
    def _apply_additional_factors(self, base_similarity: float, project: Dict, freelancer: Dict) -> float:
        """Ek faktörleri uygula"""
        adjusted_similarity = base_similarity
        
        # Fiyat uyumluluğu
        budget_factor = self._check_budget_compatibility(project, freelancer)
        adjusted_similarity *= (0.8 + budget_factor * 0.2)
        
        # Deneyim bonusu
        experience_bonus = min(freelancer.get('total_earnings', 0) / 50000, 0.2)
        adjusted_similarity += experience_bonus
        
        # Puan bonusu
        rating_bonus = (freelancer.get('rating', 0) - 3.0) / 10.0
        adjusted_similarity += max(0, rating_bonus)
        
        return adjusted_similarity
    
    def _check_budget_compatibility(self, project: Dict, freelancer: Dict) -> float:
        """Bütçe uyumluluğunu kontrol et"""
        project_budget = project.get('budget_max', 0) or project.get('budget_min', 0)
        freelancer_rate = freelancer.get('hourly_rate', 0)
        
        if not project_budget or not freelancer_rate:
            return 0.5
        
        # Tahmini saat hesapla (basit hesaplama)
        estimated_hours = project_budget / freelancer_rate
        
        # Makul saat aralığı (10-200 saat)
        if 10 <= estimated_hours <= 200:
            return 1.0
        elif 5 <= estimated_hours <= 300:
            return 0.7
        else:
            return 0.3
    
    async def _get_match_reasons(self, project: Dict, freelancer: Dict) -> List[str]:
        """Eşleşme nedenlerini belirle"""
        reasons = []
        
        # Beceri eşleşmesi
        project_skills = set(project.get('required_skills', []))
        freelancer_skills = set(freelancer.get('skills', []))
        common_skills = project_skills.intersection(freelancer_skills)
        
        if common_skills:
            reasons.append(f"{', '.join(list(common_skills)[:3])} uzmanı")
        
        # Deneyim
        if freelancer.get('total_earnings', 0) > 10000:
            reasons.append("Deneyimli freelancer")
        
        # Puan
        if freelancer.get('rating', 0) >= 4.5:
            reasons.append("Yüksek puanlı")
        
        # Benzer projeler
        if freelancer.get('total_earnings', 0) > 0:
            reasons.append("Benzer projeler tamamlamış")
        
        return reasons[:3]  # En fazla 3 neden
    
    def _check_availability(self, freelancer: Dict) -> str:
        """Müsaitlik durumunu kontrol et"""
        # Basit hesaplama - gerçek uygulamada daha karmaşık olabilir
        if freelancer.get('total_earnings', 0) < 5000:
            return "Hemen"
        elif freelancer.get('total_earnings', 0) < 20000:
            return "1 hafta sonra"
        else:
            return "2 hafta sonra"
    
    def _estimate_cost(self, project: Dict, freelancer: Dict) -> float:
        """Tahmini maliyet hesapla"""
        hourly_rate = freelancer.get('hourly_rate', 50)
        
        # Basit tahmin - gerçek uygulamada daha detaylı olabilir
        if project.get('difficulty_level') == 'easy':
            estimated_hours = 20
        elif project.get('difficulty_level') == 'hard':
            estimated_hours = 80
        else:
            estimated_hours = 40
        
        return hourly_rate * estimated_hours
    
    async def get_recommendations(self, user_id: int, project_type: str = None) -> List[Dict]:
        """Kullanıcı için proje önerileri"""
        try:
            # Bu fonksiyon kullanıcının geçmiş davranışlarına göre
            # proje önerileri sunabilir
            return []
        except Exception as e:
            logger.error(f"Öneri hatası: {e}")
            return [] 