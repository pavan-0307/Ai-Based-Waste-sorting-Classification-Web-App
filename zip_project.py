import os
import zipfile

def zip_project(source_dir, output_filename):
    # Folders to exclude
    exclude_folders = {'node_modules', 'venv', '.git', '__pycache__', '.gemini', 'dist', 'coverage'}
    
    with zipfile.ZipFile(output_filename, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(source_dir):
            # Modify dirs in-place to skip excluded folders
            dirs[:] = [d for d in dirs if d not in exclude_folders]
            
            for file in files:
                if file.endswith('.zip') or file.endswith('.pyc'):
                    continue
                    
                file_path = os.path.join(root, file)
                arcname = os.path.relpath(file_path, source_dir)
                print(f"Adding {arcname}")
                zipf.write(file_path, arcname)

if __name__ == "__main__":
    source = r"c:\Users\pavan\OneDrive\Desktop\MCA project\AI-Waste-Sorting-Web-App-Pytorch"
    destination = r"c:\Users\pavan\OneDrive\Desktop\AI-Waste-Sorting-Web-App-Pytorch_Backup.zip"
    print(f"Zipping {source} to {destination}...")
    zip_project(source, destination)
    print("Backup complete!")
