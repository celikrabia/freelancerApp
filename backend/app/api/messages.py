from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.core.database import get_db
from app.models.user import User
from app.models.message import Message
from app.schemas.message import MessageCreate, MessageResponse, ConversationResponse
from app.api.auth import get_current_user

router = APIRouter(prefix="/messages", tags=["Messages"])


@router.post("/", response_model=MessageResponse)
async def send_message(
    message_data: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mesaj gönder"""
    # Alıcının var olduğunu kontrol et
    recipient = db.query(User).filter(User.id == message_data.recipient_id).first()
    if not recipient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recipient not found"
        )
    
    # Kendine mesaj göndermeyi engelle
    if current_user.id == message_data.recipient_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot send message to yourself"
        )
    
    # Mesaj oluştur
    db_message = Message(
        sender_id=current_user.id,
        recipient_id=message_data.recipient_id,
        content=message_data.content,
        message_type=message_data.message_type or "text"
    )
    
    db.add(db_message)
    db.commit()
    db.refresh(db_message)
    
    return MessageResponse(
        id=db_message.id,
        sender_id=db_message.sender_id,
        recipient_id=db_message.recipient_id,
        content=db_message.content,
        message_type=db_message.message_type,
        is_read=db_message.is_read,
        created_at=db_message.created_at,
        sender_name=current_user.full_name,
        recipient_name=recipient.full_name
    )


@router.get("/conversations", response_model=List[ConversationResponse])
async def get_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Kullanıcının konuşmalarını getir"""
    # Son mesajları al
    conversations = db.query(Message).filter(
        (Message.sender_id == current_user.id) | (Message.recipient_id == current_user.id)
    ).order_by(Message.created_at.desc()).all()
    
    # Benzersiz konuşmaları grupla
    conversation_map = {}
    for message in conversations:
        other_user_id = message.recipient_id if message.sender_id == current_user.id else message.sender_id
        
        if other_user_id not in conversation_map:
            other_user = db.query(User).filter(User.id == other_user_id).first()
            if other_user:  # Kullanıcı varsa ekle
                conversation_map[other_user_id] = {
                    "user_id": other_user_id,
                    "user_name": other_user.full_name,
                    "last_message": message.content,
                    "last_message_time": message.created_at,
                    "unread_count": 0
                }
    
    # Okunmamış mesaj sayısını hesapla
    unread_messages = db.query(Message).filter(
        (Message.recipient_id == current_user.id) & (Message.is_read == False)
    ).all()
    
    for message in unread_messages:
        if message.sender_id in conversation_map:
            conversation_map[message.sender_id]["unread_count"] += 1
    
    return list(conversation_map.values())


@router.get("/conversation/{user_id}", response_model=List[MessageResponse])
async def get_conversation(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Belirli bir kullanıcı ile olan konuşmayı getir"""
    # İki yönlü mesajları al
    messages = db.query(Message).filter(
        ((Message.sender_id == current_user.id) & (Message.recipient_id == user_id)) |
        ((Message.sender_id == user_id) & (Message.recipient_id == current_user.id))
    ).order_by(Message.created_at.asc()).all()
    
    # Mesajları okundu olarak işaretle
    for message in messages:
        if message.recipient_id == current_user.id and not message.is_read:
            message.is_read = True
    
    db.commit()
    
    # Kullanıcı bilgilerini al
    other_user = db.query(User).filter(User.id == user_id).first()
    if not other_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return [
        MessageResponse(
            id=message.id,
            sender_id=message.sender_id,
            recipient_id=message.recipient_id,
            content=message.content,
            message_type=message.message_type,
            is_read=message.is_read,
            created_at=message.created_at,
            sender_name=current_user.full_name if message.sender_id == current_user.id else other_user.full_name,
            recipient_name=other_user.full_name if message.recipient_id == other_user.id else current_user.full_name
        )
        for message in messages
    ]


@router.put("/{message_id}/read")
async def mark_as_read(
    message_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mesajı okundu olarak işaretle"""
    message = db.query(Message).filter(
        (Message.id == message_id) & (Message.recipient_id == current_user.id)
    ).first()
    
    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message not found"
        )
    
    message.is_read = True
    db.commit()
    
    return {"message": "Message marked as read"}


@router.get("/unread-count")
async def get_unread_count(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Okunmamış mesaj sayısını getir"""
    count = db.query(Message).filter(
        (Message.recipient_id == current_user.id) & (Message.is_read == False)
    ).count()
    
    return {"unread_count": count} 