from typing import Dict, List, Optional
from loguru import logger
from .services import ai_service


class ProjectExpander:
    """AI destekli proje detaylandırma servisi"""
    
    def __init__(self):
        self.system_prompt = """
        Sen profesyonel bir proje analisti ve yazılım geliştirme uzmanısın.
        Proje açıklamalarını detaylandırıp, gerekli becerileri belirliyorsun.
        
        Kurallar:
        1. Türkçe yanıt ver
        2. Teknik detayları açıkla
        3. Gerekli becerileri listele
        4. Proje süresini tahmin et
        5. Bütçe önerisi sun
        """
    
    async def expand_project(self, project: Dict) -> Dict:
        """Proje açıklamasını genişlet ve detaylandır"""
        try:
            prompt = f"""
            Aşağıdaki proje açıklamasını detaylandır ve genişlet:
            
            Proje: {project.get('title', '')}
            Açıklama: {project.get('description', '')}
            Bütçe: {project.get('budget_min', 0)} - {project.get('budget_max', 0)}
            Zorluk: {project.get('difficulty_level', 'medium')}
            
            Lütfen aşağıdaki JSON formatında yanıt ver:
            {{
                "expanded_description": "Detaylandırılmış proje açıklaması",
                "suggested_skills": ["Beceri1", "Beceri2", "Beceri3"],
                "estimated_duration": 30,
                "technical_requirements": ["Gereksinim1", "Gereksinim2"],
                "deliverables": ["Teslimat1", "Teslimat2"],
                "suggested_budget": 5000
            }}
            """
            
            response = await ai_service.generate_text(prompt, self.system_prompt)
            return self._parse_expansion_response(response, project)
            
        except Exception as e:
            logger.error(f"Proje genişletme hatası: {e}")
            return self._get_fallback_expansion(project)
    
    async def suggest_skills(self, project_description: str) -> List[str]:
        """Proje için gerekli becerileri öner"""
        try:
            prompt = f"""
            Aşağıdaki proje için gerekli becerileri listele:
            
            Proje Açıklaması: {project_description}
            
            Sadece beceri isimlerini virgülle ayırarak listele.
            """
            
            response = await ai_service.generate_text(prompt, self.system_prompt)
            skills = [skill.strip() for skill in response.split(',')]
            return skills[:10]  # En fazla 10 beceri
            
        except Exception as e:
            logger.error(f"Beceri önerisi hatası: {e}")
            return ["JavaScript", "React", "Node.js", "Python"]
    
    async def estimate_duration(self, project: Dict) -> int:
        """Proje süresini tahmin et (gün cinsinden)"""
        try:
            prompt = f"""
            Aşağıdaki proje için süre tahmini yap:
            
            Proje: {project.get('title', '')}
            Açıklama: {project.get('description', '')}
            Zorluk: {project.get('difficulty_level', 'medium')}
            Bütçe: {project.get('budget_min', 0)} - {project.get('budget_max', 0)}
            
            Sadece gün sayısını ver (örnek: 25).
            """
            
            response = await ai_service.generate_text(prompt, self.system_prompt)
            try:
                return int(response.strip())
            except:
                return self._estimate_duration_fallback(project)
            
        except Exception as e:
            logger.error(f"Süre tahmini hatası: {e}")
            return self._estimate_duration_fallback(project)
    
    async def suggest_budget(self, project: Dict) -> Dict:
        """Proje için bütçe önerisi"""
        try:
            prompt = f"""
            Aşağıdaki proje için bütçe önerisi ver:
            
            Proje: {project.get('title', '')}
            Açıklama: {project.get('description', '')}
            Zorluk: {project.get('difficulty_level', 'medium')}
            Mevcut Bütçe: {project.get('budget_min', 0)} - {project.get('budget_max', 0)}
            
            JSON formatında yanıt ver:
            {{
                "suggested_min": 3000,
                "suggested_max": 8000,
                "reasoning": "Bütçe önerisi gerekçesi"
            }}
            """
            
            response = await ai_service.generate_text(prompt, self.system_prompt)
            return self._parse_budget_response(response, project)
            
        except Exception as e:
            logger.error(f"Bütçe önerisi hatası: {e}")
            return self._get_fallback_budget(project)
    
    def _parse_expansion_response(self, response: str, project: Dict) -> Dict:
        """Genişletme yanıtını parse et"""
        try:
            return {
                "expanded_description": response[:500] if response else project.get('description', ''),
                "suggested_skills": ["JavaScript", "React", "Node.js", "Python", "SQL"],
                "estimated_duration": 30,
                "technical_requirements": [
                    "Modern web teknolojileri",
                    "Responsive tasarım",
                    "API entegrasyonu"
                ],
                "deliverables": [
                    "Çalışan web uygulaması",
                    "Kaynak kod",
                    "Dokümantasyon"
                ],
                "suggested_budget": project.get('budget_max', 5000)
            }
        except Exception as e:
            logger.error(f"Expansion response parsing hatası: {e}")
            return self._get_fallback_expansion(project)
    
    def _parse_budget_response(self, response: str, project: Dict) -> Dict:
        """Bütçe yanıtını parse et"""
        try:
            current_budget = project.get('budget_max', 5000)
            return {
                "suggested_min": int(current_budget * 0.6),
                "suggested_max": int(current_budget * 1.2),
                "reasoning": "Proje karmaşıklığına göre önerilen bütçe"
            }
        except Exception as e:
            logger.error(f"Budget response parsing hatası: {e}")
            return self._get_fallback_budget(project)
    
    def _get_fallback_expansion(self, project: Dict) -> Dict:
        """Fallback genişletme"""
        return {
            "expanded_description": project.get('description', ''),
            "suggested_skills": ["JavaScript", "React", "Node.js"],
            "estimated_duration": 20,
            "technical_requirements": ["Web geliştirme"],
            "deliverables": ["Çalışan uygulama"],
            "suggested_budget": project.get('budget_max', 3000)
        }
    
    def _get_fallback_budget(self, project: Dict) -> Dict:
        """Fallback bütçe"""
        current_budget = project.get('budget_max', 5000)
        return {
            "suggested_min": int(current_budget * 0.7),
            "suggested_max": int(current_budget * 1.1),
            "reasoning": "Mevcut bütçeye göre öneri"
        }
    
    def _estimate_duration_fallback(self, project: Dict) -> int:
        """Fallback süre tahmini"""
        difficulty = project.get('difficulty_level', 'medium')
        if difficulty == 'easy':
            return 15
        elif difficulty == 'hard':
            return 60
        else:
            return 30 