#!/bin/bash

# ==========================================
# KONFIGURASI
# ==========================================
HOST="ecommerce.fukumi.co.id"
USER="fukumico"
PORT="45022"
REMOTE_PATH="ecommerce.fukumi.co.id"
ZIP_FILE="deploy_frontend.zip"
KEY_FILE="./fukumi_ecommerce"  # Lokasi private key yang kita buat tadi

echo "=========================================="
echo "MULAI PROSES DEPLOYMENT NEXT.JS"
echo "=========================================="

# 1. Compress file (Termasuk .git dan .next)
echo "[1/6] Mengompres file project (termasuk .next & .git)..."
if [ -f "$ZIP_FILE" ]; then
    rm "$ZIP_FILE"
fi

# PERBAIKAN: Hanya exclude node_modules dan file zip itu sendiri
# .git dan .next sekarang IKUT masuk.
zip -r -q "$ZIP_FILE" . -x "node_modules/*" -x "$ZIP_FILE"

if [ $? -eq 0 ]; then
    echo "✔ Kompresi berhasil: $ZIP_FILE"
else
    echo "❌ Gagal mengompres file."
    exit 1
fi

# 2. Backup & Buat Folder (Menggunakan Identity File -i)
echo "[2,3/6] Masuk ke server, backup & setup folder..."

ssh -i "$KEY_FILE" -p "$PORT" -o StrictHostKeyChecking=no "$USER@$HOST" << EOF
    cd $REMOTE_PATH || exit
    
    # Backup folder lama jika ada
    if [ -d "frontend" ]; then
        rm -rf frontend_bc
        mv frontend frontend_bc
        echo "✔ Folder frontend lama -> frontend_bc"
    fi
    
    mkdir frontend
EOF

# 3. Upload File (Menggunakan scp dengan key)
echo "[4/6] Mengupload file zip..."
scp -i "$KEY_FILE" -P "$PORT" -o StrictHostKeyChecking=no "$ZIP_FILE" "$USER@$HOST:$REMOTE_PATH/frontend/"

if [ $? -eq 0 ]; then
    echo "✔ Upload berhasil."
else
    echo "❌ Upload gagal. Cek koneksi internet atau firewall."
    exit 1
fi

# 4. Extract & Clean Up
echo "[5,6/6] Extract file di server..."

ssh -i "$KEY_FILE" -p "$PORT" -o StrictHostKeyChecking=no "$USER@$HOST" << EOF
    cd $REMOTE_PATH/frontend || exit
    
    unzip -o -q $ZIP_FILE
    rm $ZIP_FILE
    echo "✔ Extract selesai & Zip dihapus."
EOF

# Hapus zip lokal
rm "$ZIP_FILE"

echo "=========================================="
echo "DEPLOYMENT SELESAI!"
echo "=========================================="