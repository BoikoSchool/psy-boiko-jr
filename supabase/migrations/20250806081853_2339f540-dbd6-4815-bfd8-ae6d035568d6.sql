-- Додаємо зовнішній ключ між profiles та user_roles
ALTER TABLE profiles 
ADD CONSTRAINT fk_profiles_user_roles 
FOREIGN KEY (user_id) REFERENCES user_roles(user_id) ON DELETE CASCADE;