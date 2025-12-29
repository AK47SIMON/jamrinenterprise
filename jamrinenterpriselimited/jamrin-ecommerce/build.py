#!/usr/bin/env python3
import os
import shutil
import subprocess
import sys

def setup_matplotlib_for_plotting():
    """
    Setup matplotlib and seaborn for plotting with proper configuration.
    Call this function before creating any plots to ensure proper rendering.
    """
    import warnings
    import matplotlib.pyplot as plt
    import seaborn as sns

    # Ensure warnings are printed
    warnings.filterwarnings('default')  # Show all warnings

    # Configure matplotlib for non-interactive mode
    plt.switch_backend("Agg")

    # Set chart style
    plt.style.use("seaborn-v0_8")
    sns.set_palette("husl")

    # Configure platform-appropriate fonts for cross-platform compatibility
    # Must be set after style.use, otherwise will be overridden by style configuration
    plt.rcParams["font.sans-serif"] = ["Noto Sans CJK SC", "WenQuanYi Zen Hei", "PingFang SC", "Arial Unicode MS", "Hiragino Sans GB"]
    plt.rcParams["axes.unicode_minus"] = False

def build_project():
    """Build the static website by copying files to dist directory."""
    
    # Project root directory
    project_root = '/workspace/jamrin-ecommerce'
    dist_dir = os.path.join(project_root, 'dist')
    
    print(f"Building project from: {project_root}")
    print(f"Output directory: {dist_dir}")
    
    # Change to project directory
    os.chdir(project_root)
    
    # Install npm dependencies (optional - skip if package.json not found)
    if os.path.exists('package.json'):
        print("Installing npm dependencies...")
        try:
            subprocess.run(['npm', 'install'], check=True, capture_output=True)
            print("✓ npm dependencies installed")
        except subprocess.CalledProcessError as e:
            print(f"Warning: npm install failed: {e}")
    else:
        print("No package.json found, skipping npm install")
    
    # Create dist directory
    if os.path.exists(dist_dir):
        print(f"Removing existing dist directory...")
        shutil.rmtree(dist_dir)
    
    os.makedirs(dist_dir, exist_ok=True)
    print(f"✓ Created dist directory")
    
    # Directories to copy
    dirs_to_copy = ['css', 'js', 'images']
    
    for dir_name in dirs_to_copy:
        src = dir_name
        dst = os.path.join(dist_dir, dir_name)
        if os.path.exists(src):
            shutil.copytree(src, dst)
            print(f"✓ Copied {dir_name}/")
    
    # Files to copy
    files_to_copy = ['index.html', 'admin.html', 'README.md']
    
    for file_name in files_to_copy:
        src = file_name
        dst = os.path.join(dist_dir, file_name)
        if os.path.exists(src):
            shutil.copy2(src, dst)
            print(f"✓ Copied {file_name}")
    
    # List dist contents
    print("\nDist directory contents:")
    for item in os.listdir(dist_dir):
        item_path = os.path.join(dist_dir, item)
        if os.path.isdir(item_path):
            print(f"  📁 {item}/")
        else:
            print(f"  📄 {item}")
    
    print("\n✓ Build completed successfully!")
    return dist_dir

if __name__ == '__main__':
    build_project()
