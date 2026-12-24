import os
import shutil
from google.colab import drive

def save_to_drive():
    print("1. Đang nén các file quan trọng...")
    # Thư mục chứa các file cần thiết
    export_dir = "export_model"
    os.makedirs(export_dir, exist_ok=True)
    
    # Copy 3 file cốt lõi
    try:
        shutil.copy("models/best/model.pt", f"{export_dir}/model.pt")
        shutil.copy("data/processed/vocab.pkl", f"{export_dir}/vocab.pkl")
        shutil.copy("data/processed/bpe_tokenizer.json", f"{export_dir}/bpe_tokenizer.json")
        print("   -> Đã gom đủ 3 file: model.pt, vocab.pkl, bpe_tokenizer.json")
    except FileNotFoundError as e:
        print(f"LỖI: Không tìm thấy file. Hãy chắc chắn bạn đã train xong. Chi tiết: {e}")
        return

    # Nén lại thành file zip
    shutil.make_archive("chatbot_model_backup", 'zip', export_dir)
    print("   -> Đã nén thành công file chatbot_model_backup.zip")

    print("\n2. Đang kết nối với Google Drive...")
    drive.mount('/content/drive')
    
    # Tạo thư mục trên Drive nếu chưa có
    drive_path = "/content/drive/MyDrive/AI_Chatbot_Backup"
    os.makedirs(drive_path, exist_ok=True)
    
    # Copy file zip sang Drive
    shutil.copy("chatbot_model_backup.zip", drive_path)
    print(f"\n✅ XONG! Đã lưu an toàn tại Google Drive: {drive_path}/chatbot_model_backup.zip")
    print("Bây giờ dù Colab có bị sập, bạn cũng không bao giờ mất model nữa!")

if __name__ == "__main__":
    save_to_drive()
