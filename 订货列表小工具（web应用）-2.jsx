// 🍽️ 餐厅级订货系统（可直接部署版｜Vercel友好）
// ✅ 已移除 shadcn/ui 依赖
// ✅ 改为纯 React + 原生 HTML
// ✅ 可直接部署到 Vercel / Netlify

import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "restaurant_order_system_v1";

export default function Page() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [pdfReady, setPdfReady] = useState(false);

  // =========================
  // 📦 动态加载 jsPDF（避免部署报错）
  // =========================
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
    script.onload = () => setPdfReady(true);
    document.body.appendChild(script);
  }, []);

  // =========================
  // 🧠 初始化
  // =========================
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setItems(JSON.parse(saved));
    else {
      setItems([
        { id: 1, name: "鸡胸肉", category: "肉类", qty: 0 },
        { id: 2, name: "面包", category: "主食", qty: 0 },
        { id: 3, name: "生菜", category: "蔬菜", qty: 0 },
      ]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  // =========================
  // ➕ 添加
  // =========================
  const addItem = () => {
    if (!name) return;
    setItems([
      ...items,
      { id: Date.now(), name, category: category || "未分类", qty: 0 },
    ]);
    setName("");
    setCategory("");
  };

  // =========================
  // ✏️ 数量
  // =========================
  const updateQty = (id, qty) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, qty: Math.max(0, Number(qty) || 0) } : i
      )
    );
  };

  // =========================
  // 🗑 删除
  // =========================
  const deleteItem = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  // =========================
  // ✋ 拖拽排序
  // =========================
  const [dragIndex, setDragIndex] = useState(null);

  const onDragStart = (index) => setDragIndex(index);

  const onDrop = (index) => {
    if (dragIndex === null) return;

    const arr = [...items];
    const dragged = arr[dragIndex];

    arr.splice(dragIndex, 1);
    arr.splice(index, 0, dragged);

    setItems(arr);
    setDragIndex(null);
  };

  const allowDrop = (e) => e.preventDefault();

  // =========================
  // 📦 订货
  // =========================
  const orderList = useMemo(() => items.filter((i) => i.qty > 0), [items]);

  // =========================
  // 📊 分类
  // =========================
  const grouped = useMemo(() => {
    const g = {};
    orderList.forEach((i) => {
      if (!g[i.category]) g[i.category] = [];
      g[i.category].push(i);
    });
    return g;
  }, [orderList]);

  // =========================
  // 📄 PDF 导出
  // =========================
  const exportPDF = () => {
    if (!pdfReady) return alert("PDF加载中，请稍后");

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    let y = 10;

    doc.text("餐厅订货清单", 10, y);
    y += 10;

    Object.entries(grouped).forEach(([cat, list]) => {
      doc.text(cat, 10, y);
      y += 8;

      list.forEach((i) => {
        doc.text(`- ${i.name} x ${i.qty}`, 15, y);
        y += 8;
      });
    });

    doc.save("order.pdf");
  };

  return (
    <div style={{ padding: 20, maxWidth: 600, margin: "auto" }}>
      <h2>🍽️ 餐厅订货系统（可部署版）</h2>

      {/* 输入 */}
      <div style={{ marginBottom: 20 }}>
        <input placeholder="商品" value={name} onChange={(e) => setName(e.target.value)} />
        <input placeholder="分类" value={category} onChange={(e) => setCategory(e.target.value)} />
        <button onClick={addItem}>添加</button>
      </div>

      {/* 列表 */}
      {items.map((i, index) => (
        <div
          key={i.id}
          draggable
          onDragStart={() => onDragStart(index)}
          onDragOver={allowDrop}
          onDrop={() => onDrop(index)}
          style={{ display: "flex", gap: 10, marginBottom: 8, border: "1px solid #ddd", padding: 6 }}
        >
          <span>☰ {i.name}</span>
          <input
            type="number"
            value={i.qty}
            onChange={(e) => updateQty(i.id, e.target.value)}
            style={{ width: 60 }}
          />
          <span>{i.category}</span>
          <button onClick={() => deleteItem(i.id)}>删除</button>
        </div>
      ))}

      {/* PDF */}
      <button onClick={exportPDF} style={{ marginTop: 20 }}>
        导出PDF
      </button>

      {/* 结果 */}
      <h3>订货清单</h3>
      {Object.entries(grouped).map(([cat, list]) => (
        <div key={cat}>
          <b>{cat}</b>
          {list.map((i) => (
            <div key={i.id}>{i.name} x {i.qty}</div>
          ))}
        </div>
      ))}
    </div>
  );
}
