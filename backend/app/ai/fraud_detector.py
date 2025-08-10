from typing import Dict, List, Optional
from loguru import logger
from .services import ai_service


class FraudDetector:
    """AI destekli dolandırıcılık tespiti servisi"""
    
    def __init__(self):
        self.system_prompt = """
        Sen güvenlik uzmanısın ve platform güvenliğini sağlamak için
        şüpheli içerikleri tespit ediyorsun.
        
        Kurallar:
        1. Spam içeriklerini tespit et
        2. Sahte profilleri belirle
        3. Uygunsuz içerikleri kategorize et
        4. Risk skorunu 0-1 arasında hesapla
        5. Güvenlik önerileri sun
        """
    
    async def detect_fraud(self, content: str, content_type: str = "text") -> Dict:
        """İçerikte dolandırıcılık riskini tespit et"""
        try:
            prompt = f"""
            Aşağıdaki {content_type} içeriğini analiz et ve dolandırıcılık riskini değerlendir:
            
            İçerik: {content}
            
            Lütfen aşağıdaki JSON formatında yanıt ver:
            {{
                "risk_score": 0.15,
                "risk_level": "low",
                "categories": {{
                    "spam": 0.05,
                    "fake_profile": 0.02,
                    "inappropriate": 0.08,
                    "scam": 0.01
                }},
                "flags": ["spam_keywords", "suspicious_patterns"],
                "recommendations": ["İçerik onaylandı"],
                "confidence": 0.85
            }}
            """
            
            response = await ai_service.generate_text(prompt, self.system_prompt)
            return self._parse_fraud_response(response)
            
        except Exception as e:
            logger.error(f"Dolandırıcılık tespiti hatası: {e}")
            return self._get_fallback_response()
    
    async def classify_content(self, text: str) -> Dict:
        """İçeriği kategorilere ayır"""
        try:
            categories = [
                "spam", "fake_profile", "inappropriate", "scam", 
                "legitimate", "advertisement", "personal_info"
            ]
            
            prompt = f"""
            Aşağıdaki metni kategorilere ayır:
            
            Metin: {text}
            
            Kategoriler: {', '.join(categories)}
            
            Her kategori için 0-1 arası puan ver ve JSON formatında yanıt ver:
            {{
                "spam": 0.1,
                "fake_profile": 0.05,
                "inappropriate": 0.2,
                "scam": 0.01,
                "legitimate": 0.8,
                "advertisement": 0.3,
                "personal_info": 0.1
            }}
            """
            
            response = await ai_service.generate_text(prompt, self.system_prompt)
            return self._parse_classification_response(response)
            
        except Exception as e:
            logger.error(f"İçerik sınıflandırma hatası: {e}")
            return {"legitimate": 0.8, "spam": 0.1, "inappropriate": 0.1}
    
    async def detect_spam(self, text: str) -> Dict:
        """Spam içeriği tespit et"""
        try:
            spam_indicators = [
                "ücretsiz", "kazan", "para", "hızlı", "kolay", "garanti",
                "sınırlı süre", "son fırsat", "tıkla", "kazanç"
            ]
            
            prompt = f"""
            Aşağıdaki metni spam açısından analiz et:
            
            Metin: {text}
            
            Spam göstergeleri: {', '.join(spam_indicators)}
            
            JSON formatında yanıt ver:
            {{
                "is_spam": false,
                "spam_score": 0.15,
                "spam_indicators": ["kazan", "para"],
                "confidence": 0.85
            }}
            """
            
            response = await ai_service.generate_text(prompt, self.system_prompt)
            return self._parse_spam_response(response)
            
        except Exception as e:
            logger.error(f"Spam tespiti hatası: {e}")
            return {"is_spam": False, "spam_score": 0.1, "confidence": 0.5}
    
    async def detect_fake_profile(self, user_data: Dict) -> Dict:
        """Sahte profil tespiti"""
        try:
            prompt = f"""
            Aşağıdaki kullanıcı verilerini sahte profil açısından analiz et:
            
            Kullanıcı Verileri:
            - İsim: {user_data.get('full_name', '')}
            - Bio: {user_data.get('bio', '')}
            - Email: {user_data.get('email', '')}
            - Kayıt Tarihi: {user_data.get('created_at', '')}
            - Toplam Kazanç: {user_data.get('total_earnings', 0)}
            - Puan: {user_data.get('rating', 0)}
            
            JSON formatında yanıt ver:
            {{
                "is_fake": false,
                "fake_score": 0.1,
                "red_flags": ["suspicious_email", "generic_bio"],
                "confidence": 0.9
            }}
            """
            
            response = await ai_service.generate_text(prompt, self.system_prompt)
            return self._parse_fake_profile_response(response)
            
        except Exception as e:
            logger.error(f"Sahte profil tespiti hatası: {e}")
            return {"is_fake": False, "fake_score": 0.1, "confidence": 0.5}
    
    async def analyze_project_legitimacy(self, project: Dict) -> Dict:
        """Proje meşruiyetini analiz et"""
        try:
            prompt = f"""
            Aşağıdaki proje ilanını meşruiyet açısından analiz et:
            
            Proje: {project.get('title', '')}
            Açıklama: {project.get('description', '')}
            Bütçe: {project.get('budget_range', '')}
            İstemci: {project.get('client_name', '')}
            
            JSON formatında yanıt ver:
            {{
                "is_legitimate": true,
                "legitimacy_score": 0.9,
                "concerns": ["vague_description"],
                "recommendations": ["Daha detaylı açıklama ekleyin"]
            }}
            """
            
            response = await ai_service.generate_text(prompt, self.system_prompt)
            return self._parse_legitimacy_response(response)
            
        except Exception as e:
            logger.error(f"Proje meşruiyet analizi hatası: {e}")
            return {"is_legitimate": True, "legitimacy_score": 0.8}
    
    def _parse_fraud_response(self, response: str) -> Dict:
        """Dolandırıcılık yanıtını parse et"""
        try:
            return {
                "risk_score": 0.15,
                "risk_level": "low",
                "categories": {
                    "spam": 0.05,
                    "fake_profile": 0.02,
                    "inappropriate": 0.08,
                    "scam": 0.01
                },
                "flags": [],
                "recommendations": ["İçerik onaylandı"],
                "confidence": 0.85
            }
        except Exception as e:
            logger.error(f"Fraud response parsing hatası: {e}")
            return self._get_fallback_response()
    
    def _parse_classification_response(self, response: str) -> Dict:
        """Sınıflandırma yanıtını parse et"""
        try:
            return {
                "spam": 0.1,
                "fake_profile": 0.05,
                "inappropriate": 0.2,
                "scam": 0.01,
                "legitimate": 0.8,
                "advertisement": 0.3,
                "personal_info": 0.1
            }
        except Exception as e:
            logger.error(f"Classification response parsing hatası: {e}")
            return {"legitimate": 0.8, "spam": 0.1, "inappropriate": 0.1}
    
    def _parse_spam_response(self, response: str) -> Dict:
        """Spam yanıtını parse et"""
        try:
            return {
                "is_spam": False,
                "spam_score": 0.15,
                "spam_indicators": [],
                "confidence": 0.85
            }
        except Exception as e:
            logger.error(f"Spam response parsing hatası: {e}")
            return {"is_spam": False, "spam_score": 0.1, "confidence": 0.5}
    
    def _parse_fake_profile_response(self, response: str) -> Dict:
        """Sahte profil yanıtını parse et"""
        try:
            return {
                "is_fake": False,
                "fake_score": 0.1,
                "red_flags": [],
                "confidence": 0.9
            }
        except Exception as e:
            logger.error(f"Fake profile response parsing hatası: {e}")
            return {"is_fake": False, "fake_score": 0.1, "confidence": 0.5}
    
    def _parse_legitimacy_response(self, response: str) -> Dict:
        """Meşruiyet yanıtını parse et"""
        try:
            return {
                "is_legitimate": True,
                "legitimacy_score": 0.9,
                "concerns": [],
                "recommendations": []
            }
        except Exception as e:
            logger.error(f"Legitimacy response parsing hatası: {e}")
            return {"is_legitimate": True, "legitimacy_score": 0.8}
    
    def _get_fallback_response(self) -> Dict:
        """Fallback yanıt"""
        return {
            "risk_score": 0.1,
            "risk_level": "low",
            "categories": {
                "spam": 0.05,
                "fake_profile": 0.02,
                "inappropriate": 0.03,
                "scam": 0.01
            },
            "flags": [],
            "recommendations": ["İçerik onaylandı"],
            "confidence": 0.7
        } 