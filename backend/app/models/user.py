# from sqlalchemy import Column, Integer, String, Boolean, DateTime, func
# from sqlalchemy.orm import declarative_base, relationship
# from datetime import datetime

# Base = declarative_base()

# class User(Base):
#     __tablename__ = "users"
    
#     id = Column(Integer, primary_key=True, index=True)
#     email = Column(String(255), unique=True, nullable=False, index=True)
#     username = Column(String(100), unique=True, nullable=True, index=True)
#     password_hash = Column(String(255), nullable=False)
    
#     # 2FA
#     totp_secret = Column(String(32), nullable=True)
#     is_2fa_enabled = Column(Boolean, default=False)
    
#     # Метаданные
#     created_at = Column(DateTime, server_default=func.now())
#     updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    
#     def __repr__(self):
#         return f"<User(id={self.id}, email={self.email})>"
    

#     connections = relationship("DBConnection", back_populates="user")

