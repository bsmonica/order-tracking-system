import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function InvoiceDownload({ order }) {
  const canDownload = ['Shipped', 'Out For Delivery', 'Delivered'].includes(order.orderStatus);
  if (!canDownload) return null;

  const handleDownload = () => {
    const doc = new jsPDF();

    // Header gradient background
    doc.setFillColor(45, 106, 79);
    doc.rect(0, 0, 210, 40, 'F');

    // Company logo area
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont(undefined, 'bold');
    doc.text('OrderTrack', 14, 20);
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text('INVOICE / ORDER RECEIPT', 14, 30);

    // Invoice Number and Date
    doc.text(`Invoice #: ${order.orderId}`, 150, 20, { align: 'right' });
    doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`, 150, 28, { align: 'right' });

    // Reset color
    doc.setTextColor(30, 41, 59);

    // Customer Info
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.text('Bill To:', 14, 55);
    doc.setFont(undefined, 'normal');
    doc.setFontSize(10);
    const customerName = order.customerName || order.userId?.name || 'N/A';
    const customerAddress = order.customerAddress || order.userId?.address || 'N/A';
    const customerMobile = order.customerMobile || order.userId?.mobile || 'N/A';
    doc.text(customerName, 14, 63);
    doc.text(customerAddress, 14, 70);
    doc.text(`Mobile: ${customerMobile}`, 14, 77);

    // Order Info
    doc.setFont(undefined, 'bold');
    doc.text('Order Info:', 120, 55);
    doc.setFont(undefined, 'normal');
    doc.text(`AWB: ${order.awbNumber}`, 120, 63);
    doc.text(`Ref: ${order.referenceNumber}`, 120, 70);
    doc.text(`Method: ${order.paymentMethod}`, 120, 77);

    // Order Items Table
    autoTable(doc, {
      startY: 90,
      head: [['Product Name', 'Quantity', 'Unit Price', 'Total Amount']],
      body: [
        [
          order.productName,
          order.quantity.toString(),
          `Rs. ${order.price.toLocaleString('en-IN')}`,
          `Rs. ${order.totalAmount.toLocaleString('en-IN')}`,
        ],
      ],
      headStyles: { fillColor: [45, 106, 79], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [232, 245, 238] },
      styles: { fontSize: 10, cellPadding: 6 },
    });

    const finalY = doc.lastAutoTable.finalY + 10;

    // Total summary
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.setFillColor(232, 245, 238);
    doc.rect(120, finalY, 76, 20, 'F');
    doc.setTextColor(45, 106, 79);
    doc.text(`Total: Rs. ${order.totalAmount.toLocaleString('en-IN')}`, 158, finalY + 13, { align: 'center' });

    // Delivery Info Table
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(11);
    doc.text('Delivery Information:', 14, finalY + 35);

    autoTable(doc, {
      startY: finalY + 40,
      head: [['Delivery Person', 'Contact']],
      body: [[order.deliveryPersonName || 'To be assigned', order.deliveryPersonPhone || 'N/A']],
      headStyles: { fillColor: [82, 183, 136], textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 10, cellPadding: 6 },
    });

    // Status
    const lastY = doc.lastAutoTable.finalY + 15;
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(`Order Status: ${order.orderStatus}  |  Payment: ${order.paymentMethod}`, 14, lastY);
    doc.text('Thank you for shopping with OrderTrack!', 105, lastY + 10, { align: 'center' });

    doc.save(`Invoice_${order.orderId}.pdf`);
  };

  return (
    <button className="btn-success" onClick={handleDownload}
      style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px' }}>
      <span>⬇️</span> Download Invoice PDF
    </button>
  );
}
