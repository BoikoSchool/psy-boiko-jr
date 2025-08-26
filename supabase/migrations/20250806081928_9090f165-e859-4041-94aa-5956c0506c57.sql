-- Додаємо унікальний індекс для user_id в user_roles
ALTER TABLE user_roles ADD CONSTRAINT user_roles_user_id_unique UNIQUE (user_id);

-- Тепер додаємо зовнішній ключ між profiles та user_roles  
ALTER TABLE profiles 
ADD CONSTRAINT fk_profiles_user_roles 
FOREIGN KEY (user_id) REFERENCES user_roles(user_id) ON DELETE CASCADE;