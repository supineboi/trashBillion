
const generateInvoice = (doc, order) => {
    const PAGE_WIDTH = doc.page.width;
    const PAGE_HEIGHT = doc.page.height;
    const MARGIN = 42;
    const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

    const colors = {
        dark: '#202522',
        green: '#526B50',
        light: '#F2F3EE',
        muted: '#777D75',
        border: '#DDE0D9',
        white: '#FFFFFF'
    };

    const formatAmount = (amount) =>
        Number(amount || 0).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    const buyerName = [
        order.buyer?.firstName,
        order.buyer?.lastName
    ].filter(Boolean).join(' ') || 'Customer';

    const orderDate = order.date ||
        new Date(order.createdAt).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });

    const drawLine = (y) => {
        doc.moveTo(MARGIN, y)
            .lineTo(PAGE_WIDTH - MARGIN, y)
            .lineWidth(0.7)
            .strokeColor(colors.border)
            .stroke();
    };

    // --------------------------------
    // HEADER
    // --------------------------------

    const drawHeader = () => {
        doc.rect(0, 0, PAGE_WIDTH, 12)
            .fill(colors.green);

        doc.fillColor(colors.dark)
            .font('Helvetica-Bold')
            .fontSize(24)
            .text('TRASHBILLION', MARGIN, 42);

        doc.fillColor(colors.muted)
            .font('Helvetica')
            .fontSize(8)
            .text('THE GARBAGE EXCHANGE', MARGIN, 72);

        doc.fillColor(colors.green)
            .font('Helvetica-Bold')
            .fontSize(21)
            .text('INVOICE', 320, 42, {
                width: PAGE_WIDTH - MARGIN - 320,
                align: 'right'
        });

        doc.fillColor(colors.dark)
            .font('Helvetica-Bold')
            .fontSize(10)
            .text(`ORDER #${order.orderNumber}`, 320, 70, {
                width: PAGE_WIDTH - MARGIN - 320,
                align: 'right'
            });

        doc.fillColor(colors.muted)
            .font('Helvetica')
            .fontSize(8)
            .text('FICTIONAL TRANSACTION RECORD', 320, 87, {
                width: PAGE_WIDTH - MARGIN - 320,
                align: 'right'
        });
        drawLine(102);
    };

    drawHeader();

    // --------------------------------
    // BUYER & ORDER INFORMATION
    // --------------------------------

    let y = 125;

    const leftX = MARGIN;
    const rightX = 310;

    // Buyer section
    doc.fillColor(colors.muted)
        .font('Helvetica-Bold')
        .fontSize(8)
        .text('BILLED TO', leftX, y);

    doc.fillColor(colors.dark)
        .font('Helvetica-Bold')
        .fontSize(12)
        .text(buyerName, leftX, y + 18, {
            width: 220
        });

    doc.fillColor(colors.muted)
        .font('Helvetica')
        .fontSize(9)
        .text(order.buyer?.email || 'Email not available', leftX, y + 37, {
            width: 220
        });

    doc.fillColor(colors.muted)
        .font('Helvetica-Bold')
        .fontSize(8)
        .text('ORDER DATE', rightX, y);

    doc.fillColor(colors.dark)
        .font('Helvetica')
        .fontSize(9)
        .text(String(orderDate), rightX, y + 18);

    doc.fillColor(colors.muted)
        .font('Helvetica-Bold')
        .fontSize(8)
        .text('ORDER STATUS', rightX, y + 43);

    doc.fillColor(colors.green)
        .font('Helvetica-Bold')
        .fontSize(9)
        .text(String(order.status).toUpperCase(), rightX, y + 57);

    y = 210;
    drawLine(y);

    // --------------------------------
    // ITEMS TABLE
    // --------------------------------

    y += 24;

    doc.fillColor(colors.dark)
        .font('Helvetica-Bold')
        .fontSize(13)
        .text('ACQUIRED ASSETS', MARGIN, y);

    y += 27;

    const columns = {
        item: MARGIN + 10,
        quantity: MARGIN + 250,
        unit: MARGIN + 320,
        total: MARGIN + 415
    };

    const widths = {
        item: 225,
        quantity: 60,
        unit: 85,
        total: 85
    };

    const drawTableHeader = () => {
        doc.rect(MARGIN, y, CONTENT_WIDTH, 30)
            .fill(colors.light);

        doc.fillColor(colors.muted)
            .font('Helvetica-Bold')
            .fontSize(8);

        doc.text('ITEM DESCRIPTION', columns.item, y + 10);

        doc.text('QUANTITY', columns.quantity, y + 10, {
            width: widths.quantity,
            align: 'center'
        });

        doc.text('UNIT VALUE', columns.unit, y + 10, {
            width: widths.unit,
            align: 'right'
        });

        doc.text('LINE TOTAL', columns.total, y + 10, {
            width: widths.total,
            align: 'right'
        });

        y += 30;
    };

    const drawNewPage = () => {
        doc.addPage();

        y = 40;

        doc.fillColor(colors.dark)
            .font('Helvetica-Bold')
            .fontSize(14)
            .text('TRASHBILLION', MARGIN, y);

        doc.fillColor(colors.muted)
            .font('Helvetica')
            .fontSize(8)
            .text(`INVOICE #${order.orderNumber}`, 350, y + 4, {
                width: PAGE_WIDTH - MARGIN - 350,
                align: 'right'
            });

        y += 30;
        drawLine(y);
        y += 18;

        drawTableHeader();
    };

    drawTableHeader();

    order.items.forEach((item) => {
        const titleHeight = doc.heightOfString(
            item.title,
            {
                width: widths.item,
                font: 'Helvetica-Bold',
                fontSize: 9
            }
        );

        const categoryHeight = item.categoryName
            ? doc.heightOfString(item.categoryName, {
                width: widths.item,
                font: 'Helvetica',
                fontSize: 8
            })
            : 0;

        const rowHeight = Math.max(
            42,
            titleHeight + categoryHeight + 18
        );

        if (y + rowHeight > PAGE_HEIGHT - 100) {
            drawNewPage();
        }

        const rowY = y;

        // Item title
        doc.fillColor(colors.dark)
            .font('Helvetica-Bold')
            .fontSize(9)
            .text(item.title, columns.item, rowY + 9, {
                width: widths.item
            });

        // Category
        if (item.categoryName) {
            doc.fillColor(colors.muted)
                .font('Helvetica')
                .fontSize(8)
                .text(item.categoryName, columns.item, rowY + 12 + titleHeight, {
                    width: widths.item
                });
        }

        // Quantity
        doc.fillColor(colors.dark)
            .font('Helvetica')
            .fontSize(9)
            .text(
                `${formatAmount(item.quantity)} ${item.unit}`,
                columns.quantity,
                rowY + 14,
                {
                    width: widths.quantity,
                    align: 'center'
                }
            );

        // Unit valuation
        doc.text(
            `Rs. ${formatAmount(item.unitValuation)}`,
            columns.unit,
            rowY + 14,
            {
                width: widths.unit,
                align: 'right'
            }
        );

        // Line total
        doc.font('Helvetica-Bold')
            .text(
                `Rs. ${formatAmount(item.lineTotal)}`,
                columns.total,
                rowY + 14,
                {
                    width: widths.total,
                    align: 'right'
                }
            );

        y += rowHeight;
        drawLine(y);
    });

    // --------------------------------
    // ORDER SUMMARY
    // --------------------------------

    y += 24;

    const totalItems = order.items.reduce(
        (sum, item) => sum + Number(item.quantity),
        0
    );

    // Keep summary together on one page
    if (y + 160 > PAGE_HEIGHT - 55) {
        doc.addPage();
        y = 55;
    }

    doc.fillColor(colors.muted)
        .font('Helvetica')
        .fontSize(9)
        .text('TOTAL ITEM QUANTITY', MARGIN, y);

    doc.fillColor(colors.dark)
        .font('Helvetica-Bold')
        .text(`${formatAmount(totalItems)} units`, 350, y, {
            width: 145,
            align: 'right'
        });

    y += 27;

    // Total box
    doc.rect(MARGIN, y, CONTENT_WIDTH, 76)
        .fill(colors.light);

    doc.fillColor(colors.green)
        .font('Helvetica-Bold')
        .fontSize(9)
        .text('TOTAL FICTIONAL VALUATION', MARGIN + 16, y + 15);

    doc.fillColor(colors.dark)
        .font('Helvetica-Bold')
        .fontSize(21)
        .text(
            `Rs. ${formatAmount(order.totalAmount)}`,
            MARGIN + 16,
            y + 34
        );

    y += 98;

    // --------------------------------
    // SATIRICAL MESSAGE
    // --------------------------------

    doc.fillColor(colors.green)
        .font('Helvetica-Bold')
        .fontSize(9)
        .text('A NOTE FROM THE EXCHANGE', MARGIN, y);

    y += 16;

    doc.fillColor(colors.dark)
        .font('Helvetica')
        .fontSize(9)
        .text(
            'An excellent addition to your portfolio. Whether the world agrees is another matter.',
            MARGIN,
            y,
            {
                width: CONTENT_WIDTH
            }
        );

    y += 35;

    // --------------------------------
    // DISCLAIMER
    // --------------------------------

    drawLine(y);

    y += 14;

    doc.fillColor(colors.muted)
        .font('Helvetica-Bold')
        .fontSize(8)
        .text('DISCLAIMER', MARGIN, y);

    y += 14;

    doc.font('Helvetica')
        .fontSize(8)
        .text(
            'This is a fictional transaction record. No actual money was charged, no physical goods were purchased or delivered, and no real-world environmental impact is claimed.',
            MARGIN,
            y,
            {
                width: CONTENT_WIDTH,
                lineGap: 3
            }
        );

    // --------------------------------
    // FOOTER
    // --------------------------------

    doc.fillColor(colors.green)
        .font('Helvetica-Bold')
        .fontSize(8)
        .text(
            'TRASHBILLION | TURNING WASTE INTO WEALTH (ON PAPER)',
            MARGIN,
            PAGE_HEIGHT - 40,
            {
                width: CONTENT_WIDTH,
                align: 'center'
            }
        );
};

module.exports = generateInvoice;
