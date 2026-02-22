import { useState, useEffect } from "react";
import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  orderBy,
  query,
} from "firebase/firestore";
import { getAuth, signOut } from "firebase/auth";

export default function Dashboard({ user }) {
  const auth = getAuth();

  const [customer, setCustomer] = useState("");
  const [mobile, setMobile] = useState("");
  const [netWeight, setNetWeight] = useState("");
  const [rate, setRate] = useState("");
  const [history, setHistory] = useState([]);

  const [searchCustomer, setSearchCustomer] = useState("");
  const [searchDate, setSearchDate] = useState("");

  const netMinus5 = netWeight ? Number(netWeight) * 0.95 : 0;
  const totalAmount = netMinus5 * (rate ? Number(rate) : 0);

  // Fetch Data
  const fetchHistory = async () => {
    const q = query(collection(db, "weights"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setHistory(data);
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Save
  const saveData = async () => {
    if (!customer || !netWeight || !rate) {
      alert("Please fill all fields");
      return;
    }

    await addDoc(collection(db, "weights"), {
      customer,
      mobile,
      netWeight: Number(netWeight),
      netMinus5,
      rate: Number(rate),
      totalAmount,
      createdAt: new Date(),
    });

    setCustomer("");
    setMobile("");
    setNetWeight("");
    setRate("");

    fetchHistory();
  };

  // Delete
  const deleteRecord = async (id) => {
    await deleteDoc(doc(db, "weights", id));
    fetchHistory();
  };

  // Logout
  const handleLogout = async () => {
    await signOut(auth);
  };

  // Format Date
  const formatDate = (item) => {
    if (item?.createdAt?.seconds) {
      return new Date(item.createdAt.seconds * 1000).toLocaleString();
    }
    return "-";
  };

  // Print
  const handlePrint = (item) => {
    const createdDate = formatDate(item);

    const win = window.open("", "", "width=800,height=700");
    win.document.write(`
      <html>
        <head>
          <title>Invoice</title>
          <style>
            body { font-family: Arial; padding: 30px; }
            h2 { text-align:center; color:#1e7e34; }
            table { width:100%; border-collapse: collapse; margin-top:20px; }
            th, td { border:1px solid #ccc; padding:10px; text-align:left; }
            .total { text-align:right; font-size:18px; font-weight:bold; }
          </style>
        </head>
        <body>
          <h2>SRI VENKATESHWARA FRUITS MARKET</h2>
          <p><strong>Date:</strong> ${createdDate}</p>
          <p><strong>Customer:</strong> ${item?.customer || "-"}</p>
          <p><strong>Mobile:</strong> ${item?.mobile || "-"}</p>

          <table>
            <tr>
              <th>Net Weight</th>
              <th>Net - 5%</th>
              <th>Rate</th>
              <th>Total</th>
            </tr>
            <tr>
              <td>${item?.netWeight || 0} Kg</td>
              <td>${item?.netMinus5?.toFixed(2) || 0} Kg</td>
              <td>₹${item?.rate || 0}</td>
              <td>₹${item?.totalAmount?.toFixed(2) || 0}</td>
            </tr>
          </table>

          <p class="total">Grand Total: ₹${item?.totalAmount?.toFixed(2) || 0}</p>
        </body>
      </html>
    `);
    win.document.close();
    win.print();
  };

  // WhatsApp
  const handleWhatsApp = (item) => {
    if (!item?.mobile) {
      alert("Mobile number not available");
      return;
    }

    const message = `
SRI VENKATESHWARA FRUITS MARKET

Date: ${formatDate(item)}
Customer: ${item?.customer || "-"}
Weight: ${item?.netWeight || 0} Kg
Net - 5%: ${item?.netMinus5?.toFixed(2) || 0} Kg
Rate: ₹${item?.rate || 0}
Total: ₹${item?.totalAmount?.toFixed(2) || 0}

Thank You 🙏
    `;

    const url = `https://wa.me/91${item.mobile}?text=${encodeURIComponent(
      message
    )}`;

    window.open(url, "_blank");
  };

  // SAFE Filter
  const filteredHistory = history.filter((item) => {
    const customerName = item?.customer ? String(item.customer) : "";
    const searchValue = searchCustomer ? searchCustomer.toLowerCase() : "";

    const matchCustomer = customerName
      .toLowerCase()
      .includes(searchValue);

    let itemDate = "";
    if (item?.createdAt?.seconds) {
      itemDate = new Date(item.createdAt.seconds * 1000)
        .toISOString()
        .split("T")[0];
    }

    const matchDate = searchDate ? itemDate === searchDate : true;

    return matchCustomer && matchDate;
  });

  return (
    <div style={{ padding: 20, background: "#f4f6f9", minHeight: "100vh" }}>
      {/* Header */}
      <div
        style={{
          background: "#1e7e34",
          color: "white",
          padding: 20,
          borderRadius: 10,
          marginBottom: 30,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <h1 style={{ margin: 0 }}>SRI VENKATESHWARA FRUITS MARKET</h1>
          <p style={{ margin: 0 }}>Logged in as: {user?.email}</p>
        </div>

        <button
          onClick={handleLogout}
          style={{
            background: "red",
            color: "white",
            border: "none",
            padding: "10px 15px",
            borderRadius: 8,
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 20 }}>
        {/* Entry Section */}
        <div style={cardStyle}>
          <h2>Customer Entry</h2>

          <input placeholder="Customer Name" value={customer} onChange={(e)=>setCustomer(e.target.value)} style={inputStyle}/>
          <input placeholder="Mobile Number" value={mobile} onChange={(e)=>setMobile(e.target.value)} style={inputStyle}/>
          <input type="number" placeholder="Net Weight (Kg)" value={netWeight} onChange={(e)=>setNetWeight(e.target.value)} style={inputStyle}/>
          <input type="number" placeholder="Rate per Kg" value={rate} onChange={(e)=>setRate(e.target.value)} style={inputStyle}/>

          <div style={{ background:"#e6f4ea", padding:15, borderRadius:8, marginBottom:15 }}>
            <p><strong>Net - 5%:</strong> {netMinus5.toFixed(2)} Kg</p>
            <p><strong>Total:</strong> ₹ {totalAmount.toFixed(2)}</p>
          </div>

          <button onClick={saveData} style={saveBtn}>
            Save Record
          </button>
        </div>

        {/* Transaction History */}
        <div style={cardStyle}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:15, flexWrap:"wrap", gap:10 }}>
            <h2 style={{ margin:0 }}>Transaction History</h2>

            <div style={{ display:"flex", gap:10 }}>
              <input type="text" placeholder="🔎 Search Customer" value={searchCustomer} onChange={(e)=>setSearchCustomer(e.target.value)} style={searchInput}/>
              <input type="date" value={searchDate} onChange={(e)=>setSearchDate(e.target.value)} style={searchInput}/>
            </div>
          </div>

          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr style={{ background:"#f1f1f1" }}>
                <th style={thStyle}>Date</th>
                <th style={thStyle}>Customer</th>
                <th style={thStyle}>Total</th>
                <th style={thStyle}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map((item)=>(
                <tr key={item.id}>
                  <td style={tdStyle}>{formatDate(item)}</td>
                  <td style={tdStyle}>{item?.customer || "-"}</td>
                  <td style={tdStyle}>₹ {item?.totalAmount?.toFixed(2) || 0}</td>
                  <td style={tdStyle}>
                    <button onClick={()=>handlePrint(item)} style={actionBtn}>🖨 Print</button>
                    <button onClick={()=>handleWhatsApp(item)} style={actionBtn}>📲 WhatsApp</button>
                    <button onClick={()=>deleteRecord(item.id)} style={{...actionBtn, background:"red"}}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredHistory.length === 0 && <p>No Transactions Found</p>}
        </div>
      </div>
    </div>
  );
}

const cardStyle = {
  background:"white",
  padding:20,
  borderRadius:10,
  boxShadow:"0 2px 10px rgba(0,0,0,0.1)",
};

const inputStyle = {
  width:"100%",
  padding:10,
  marginBottom:10,
  borderRadius:5,
  border:"1px solid #ccc",
};

const searchInput = {
  padding:8,
  borderRadius:5,
  border:"1px solid #ccc",
};

const thStyle = {
  padding:10,
  textAlign:"left",
  borderBottom:"1px solid #ddd",
};

const tdStyle = {
  padding:10,
  borderBottom:"1px solid #eee",
};

const saveBtn = {
  width:"100%",
  padding:12,
  background:"#28a745",
  color:"white",
  border:"none",
  borderRadius:8,
  fontWeight:"bold",
  cursor:"pointer",
};

const actionBtn = {
  marginRight:5,
  padding:"5px 10px",
  borderRadius:5,
  border:"none",
  cursor:"pointer",
  background:"#1e7e34",
  color:"white",
};