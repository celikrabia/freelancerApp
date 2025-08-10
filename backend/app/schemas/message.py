from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class MessageCreate(BaseModel):
    recipient_id: int
    content: str
    message_type: Optional[str] = "text"


class MessageResponse(BaseModel):
    id: int
    sender_id: int
    recipient_id: int
    content: str
    message_type: str
    is_read: bool
    created_at: datetime
    sender_name: str
    recipient_name: str

    class Config:
        from_attributes = True


class ConversationResponse(BaseModel):
    user_id: int
    user_name: str
    last_message: str
    last_message_time: datetime
    unread_count: int

    class Config:
        from_attributes = True 