const pool = require("./src/db/pool");

(async () => {
  try {
    console.log("=== LAPORAN SISTEM MANAJEMEN GUDANG ===\n");

    //  1. input/output
    const result = await pool.query("SELECT * FROM produk");
    const semuaProduk = result.rows;

    if (semuaProduk.length === 0) {
      console.log("Database kosong!");
      return;
    }

    // 2. loop perulangan
  
    semuaProduk.forEach((data, index) => {
      
      //3. variabel (string & numerik)
  
      const namaBarang = data.nama;           
      const kategori = data.kategori;         
      const stokSaatIni = data.stok;          
      const hargaSatuan = data.harga_satuan;  

      //  4. operasi aritmatika (rata-rata, perkiraan)
      const nilaiTotalStok = stokSaatIni * hargaSatuan;
      const rataRataHarian = data.terjual_bulan_ini / data.hari_dalam_bulan;
      const estimasiStok30Hari = stokSaatIni - (rataRataHarian * 30);
      const reorderQuantity = (rataRataHarian * 45) - stokSaatIni;

      //  5. percabangan if-else berlapis
      let status = "Normal";
      let icon = "✅";

      if (stokSaatIni < data.min_stok || estimasiStok30Hari < 0) {
        //  logika or (||)
        status = "Kritis / Peringatan";
        icon = "📉";
      } else if (kategori.toLowerCase() === "elektronik" && stokSaatIni < 5) {
        // logika and (&&)
        status = "Prioritas Tinggi";
        icon = "💫";
      }

      // 6. string formatting
      console.log(`${index + 1}. [${kategori.toUpperCase()}] ${namaBarang}`);
      console.log(`   Stok: ${stokSaatIni} unit | Status: ${icon} ${status}`);
      console.log(`   Total Nilai: Rp ${nilaiTotalStok.toLocaleString('id-ID')}`);
      console.log(`   Rata-rata Penjualan: ${rataRataHarian.toFixed(1)}/hari`);
  
      if (stokSaatIni - (rataRataHarian * 7) <= data.min_stok) {
        console.log(`   ‼️ Peringatan: Stok akan mencapai minimum dalam 7 hari`);
      }
      
      console.log("   ---------------------------------------");
    });

  } catch (err) {
    console.error("Error saat menjalankan program:", err.message);
  } finally {
    // Menutup koneksi database
    await pool.end();
  }
})();