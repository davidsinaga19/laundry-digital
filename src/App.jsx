import { useState } from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeMenu, setActiveMenu] = useState('Dashboard');
  
  const [users] = useState([
    { id: 1, nama: 'Anekweb Admin', username: 'admin01', role: 'Administrator' },
    { id: 2, nama: 'Budi Santoso', username: 'budi_st', role: 'Karyawan' }
  ]);
  
  const [packages] = useState([
    { id: 1, nama: 'Cuci Kiloan', harga: 7000 },
    { id: 2, nama: 'Cuci Bedcover', harga: 25000 },
    { id: 3, nama: 'Cuci Blanket', harga: 15000 },
    { id: 4, nama: 'Cuci Express', harga: 12000 }
  ]);
  
  const [orders, setOrders] = useState([
    { id: 1, name: 'Farhan', package: 'Cuci Spring bed', total: 140000, berat: 20, status: 'Diproses' },
    { id: 2, name: 'Ridwan', package: 'Cuci Levis', total: 42000, berat: 6, status: 'Selesai' },
  ]);

  const [newOrder, setNewOrder] = useState({ name: '', package: '', berat: 1, total: 0 });

  const totalPendapatan = orders.reduce((sum, o) => sum + o.total, 0);

  const handlePackageChange = (pkgName, berat) => {
    const selectedPkg = packages.find(p => p.nama === pkgName);
    const harga = selectedPkg ? selectedPkg.harga : 0;
    setNewOrder({ ...newOrder, package: pkgName, berat: berat, total: harga * berat });
  };

  const handleBeratChange = (berat) => {
    const selectedPkg = packages.find(p => p.nama === newOrder.package);
    const harga = selectedPkg ? selectedPkg.harga : 0;
    const b = parseFloat(berat) || 0;
    setNewOrder({ ...newOrder, berat: b, total: harga * b });
  };

  const addOrder = () => {
    if (newOrder.name && newOrder.package && newOrder.total > 0) {
      setOrders([...orders, { id: Date.now(), ...newOrder, status: 'Diproses' }]);
      setNewOrder({ name: '', package: '', berat: 1, total: 0 });
    }
  };

  const toggleStatus = (id) => {
    setOrders(orders.map(o => o.id === id ? { ...o, status: o.status === 'Diproses' ? 'Selesai' : 'Diproses' } : o));
  };

  // Fungsi Nota Profesional dengan Estimasi Selesai
  const cetakNota = (order) => {
    const doc = new jsPDF();
    const tglSelesai = new Date();
    tglSelesai.setDate(tglSelesai.getDate() + 2); // Menambah 2 hari untuk estimasi

    doc.setFontSize(22);
    doc.text("ANEKA LAUNDRY", 105, 20, { align: "center" });
    doc.setFontSize(10);
    doc.text("Jl. Contoh Alamat No. 123, Buleleng", 105, 28, { align: "center" });
    doc.line(10, 32, 200, 32);

    doc.setFontSize(12);
    doc.text(`Customer          : ${order.name}`, 20, 45);
    doc.text(`Tanggal Transaksi : ${new Date().toLocaleDateString()}`, 20, 52);
    doc.text(`Estimasi Selesai  : ${tglSelesai.toLocaleDateString()}`, 20, 59); // Baris Baru
    
    doc.setFont("helvetica", "bold");
    doc.text("Deskripsi", 20, 72);
    doc.text("Jumlah", 140, 72);
    doc.line(20, 75, 190, 75);
    
    doc.setFont("helvetica", "normal");
    doc.text(`${order.package}`, 20, 82);
    doc.text(`${order.berat} kg`, 140, 82);
    
    doc.line(20, 92, 190, 92);
    doc.setFont("helvetica", "bold");
    doc.text(`TOTAL BAYAR : Rp ${order.total.toLocaleString()}`, 140, 102, { align: "right" });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "italic");
    doc.text("Terima kasih telah menggunakan jasa kami!", 105, 120, { align: "center" });
    
    doc.save(`Nota_${order.name}.pdf`);
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.text("Laporan Pendapatan Bulanan", 14, 15);
    doc.autoTable({
      head: [['Customer', 'Paket', 'Total', 'Status']],
      body: orders.map(o => [o.name, o.package, `Rp ${o.total.toLocaleString()}`, o.status]),
      startY: 25,
    });
    doc.save('laporan.pdf');
  };

  if (!isLoggedIn) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#343a40' }}>
        <div style={{ padding: '40px', background: 'white', borderRadius: '8px', width: '300px', textAlign: 'center' }}>
          <h2 style={{ marginBottom: '20px' }}>Login Admin</h2>
          <button onClick={() => setIsLoggedIn(true)} style={{ width: '100%', padding: '10px', background: '#007bff', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px' }}>Masuk</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f4f6f9' }}>
      <div style={{ width: '240px', backgroundColor: '#343a40', color: 'white' }}>
        <div style={{ padding: '20px', fontWeight: 'bold' }}>ANEKA LAUNDRY</div>
        {['Dashboard', 'Manajemen User', 'Transaksi', 'Paket Laundry', 'Laporan'].map(m => (
          <div key={m} onClick={() => setActiveMenu(m)} style={{ padding: '15px 20px', cursor: 'pointer', background: activeMenu === m ? '#23272b' : 'transparent' }}>{m}</div>
        ))}
        <div onClick={() => setIsLoggedIn(false)} style={{ padding: '15px 20px', cursor: 'pointer', color: '#ffc107', marginTop: '20px' }}>Logout</div>
      </div>
      
      <div style={{ flex: 1 }}>
        <div style={{ padding: '15px 20px', borderBottom: '1px solid #ddd', background: 'white' }}><h2>{activeMenu}</h2></div>
        <div style={{ padding: '20px' }}>
          {activeMenu === 'Dashboard' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
              <div style={{ background: '#17a2b8', color: 'white', padding: '20px', borderRadius: '5px' }}><h3>Total Transaksi</h3><p style={{ fontSize: '24px', fontWeight: 'bold' }}>{orders.length}</p></div>
              <div style={{ background: '#28a745', color: 'white', padding: '20px', borderRadius: '5px' }}><h3>Total Pendapatan</h3><p style={{ fontSize: '24px', fontWeight: 'bold' }}>Rp {totalPendapatan.toLocaleString()}</p></div>
              <div style={{ background: '#ffc107', color: 'black', padding: '20px', borderRadius: '5px' }}><h3>Jenis Layanan</h3><p style={{ fontSize: '24px', fontWeight: 'bold' }}>{packages.length}</p></div>
            </div>
          )}

          {activeMenu === 'Manajemen User' && (
            <div style={{ background: 'white', padding: '20px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr style={{ background: '#eee' }}><th style={{ padding: '10px', textAlign: 'left' }}>Nama</th><th style={{ textAlign: 'left' }}>Username</th><th style={{ textAlign: 'left' }}>Role</th></tr></thead>
                <tbody>{users.map(u => <tr key={u.id} style={{ borderBottom: '1px solid #eee' }}><td style={{ padding: '10px' }}>{u.nama}</td><td>{u.username}</td><td>{u.role}</td></tr>)}</tbody>
              </table>
            </div>
          )}

          {activeMenu === 'Transaksi' && (
            <div style={{ background: 'white', padding: '20px' }}>
              <div style={{ marginBottom: '20px', borderBottom: '1px solid #ddd', paddingBottom: '20px' }}>
                <h3>Tambah Transaksi Baru</h3>
                <input placeholder="Nama Customer" value={newOrder.name} onChange={(e) => setNewOrder({...newOrder, name: e.target.value})} style={{ marginRight: '10px', padding: '8px' }} />
                <select value={newOrder.package} onChange={(e) => handlePackageChange(e.target.value, newOrder.berat)} style={{ marginRight: '10px', padding: '8px' }}>
                  <option value="">-- Pilih Paket --</option>
                  {packages.map(p => <option key={p.id} value={p.nama}>{p.nama}</option>)}
                </select>
                <input type="number" step="0.1" placeholder="Berat (kg)" value={newOrder.berat} onChange={(e) => handleBeratChange(e.target.value)} style={{ marginRight: '10px', padding: '8px', width: '80px' }} />
                <input readOnly placeholder="Total Harga" value={newOrder.total} style={{ marginRight: '10px', padding: '8px', background: '#eee' }} />
                <button onClick={addOrder} style={{ padding: '8px 15px', background: '#28a745', color: 'white', border: 'none', cursor: 'pointer' }}>Tambah</button>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr style={{ background: '#eee' }}><th style={{ padding: '10px', textAlign: 'left' }}>Customer</th><th style={{ textAlign: 'left' }}>Paket</th><th style={{ textAlign: 'left' }}>Total</th><th style={{ textAlign: 'left' }}>Status</th><th style={{ textAlign: 'left' }}>Aksi</th></tr></thead>
                <tbody>{orders.map(o => (
                  <tr key={o.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '10px' }}>{o.name}</td><td>{o.package}</td><td>Rp {o.total.toLocaleString()}</td>
                    <td><button onClick={() => toggleStatus(o.id)} style={{ padding: '5px', background: o.status === 'Selesai' ? '#28a745' : '#ffc107', border: 'none', cursor: 'pointer' }}>{o.status}</button></td>
                    <td><button onClick={() => cetakNota(o)} style={{ padding: '5px 10px', background: '#17a2b8', color: 'white', border: 'none', cursor: 'pointer' }}>Cetak Nota</button></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}

          {activeMenu === 'Paket Laundry' && (
            <div style={{ background: 'white', padding: '20px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr style={{ background: '#eee' }}><th style={{ padding: '10px', textAlign: 'left' }}>Nama Paket</th><th style={{ textAlign: 'left' }}>Harga</th></tr></thead>
                <tbody>{packages.map(p => <tr key={p.id} style={{ borderBottom: '1px solid #eee' }}><td style={{ padding: '10px' }}>{p.nama}</td><td>Rp {p.harga.toLocaleString()}</td></tr>)}</tbody>
              </table>
            </div>
          )}

          {activeMenu === 'Laporan' && (
            <div style={{ background: 'white', padding: '20px' }}>
              <h3>Laporan Transaksi Keseluruhan</h3>
              <button onClick={downloadPDF} style={{ padding: '10px 20px', background: '#28a745', color: 'white', border: 'none', cursor: 'pointer', marginBottom: '20px' }}>Download Laporan (PDF)</button>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr style={{ background: '#eee' }}><th style={{ padding: '10px', textAlign: 'left' }}>Customer</th><th style={{ textAlign: 'left' }}>Paket</th><th style={{ textAlign: 'left' }}>Total</th><th style={{ textAlign: 'left' }}>Status</th></tr></thead>
                <tbody>{orders.map(o => (
                  <tr key={o.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '10px' }}>{o.name}</td><td>{o.package}</td><td>Rp {o.total.toLocaleString()}</td><td>{o.status}</td>
                  </tr>
                ))}</tbody>
                <tfoot><tr style={{ fontWeight: 'bold', background: '#f9f9f9' }}><td colSpan="2" style={{ padding: '10px' }}>Total Pendapatan</td><td colSpan="2">Rp {totalPendapatan.toLocaleString()}</td></tr></tfoot>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;