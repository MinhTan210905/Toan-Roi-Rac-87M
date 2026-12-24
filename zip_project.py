import os
import zipfile

def zip_project(output_filename="Transformer-AI-Moi-Nhat.zip"):
    # Những thư mục không cần đưa lên Colab (cho nhẹ file)
    exclude_dirs = {'.git', '__pycache__', 'models', '.pytest_cache'}
    exclude_files = {output_filename, 'chatbot_model.zip', 'chatbot_model_backup.zip'}

    print(f"Đang tạo file {output_filename}...")
    
    with zipfile.ZipFile(output_filename, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk('.'):
            # Bỏ qua các thư mục không cần thiết
            dirs[:] = [d for d in dirs if d not in exclude_dirs]
            
            for file in files:
                if file in exclude_files or file.endswith('.pyc'):
                    continue
                    
                file_path = os.path.join(root, file)
                # Đường dẫn tương đối để lưu trong zip
                arcname = os.path.relpath(file_path, '.')
                zipf.write(file_path, arcname)
                
    print(f"✅ Đóng gói thành công: {output_filename}")
    print(f"Dung lượng: {os.path.getsize(output_filename) / (1024*1024):.2f} MB")

if __name__ == "__main__":
    zip_project()
