from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib import colors
from io import BytesIO


def fatura_pdf_olustur(fatura):
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4,
                            rightMargin=2*cm, leftMargin=2*cm,
                            topMargin=2*cm, bottomMargin=2*cm)
    styles = getSampleStyleSheet()
    story = []

    # Başlık
    story.append(Paragraph(f'<b>{fatura.klinik.ad}</b>', styles['Title']))
    story.append(Paragraph(fatura.klinik.adres, styles['Normal']))
    story.append(Spacer(1, 0.5*cm))
    story.append(Paragraph(f'<b>FATURA #{fatura.pk}</b>', styles['Heading2']))
    story.append(Paragraph(f'Tarih: {fatura.olusturulma.strftime("%d.%m.%Y")}', styles['Normal']))
    story.append(Spacer(1, 0.3*cm))

    # Hasta bilgileri
    story.append(Paragraph(f'<b>Hasta:</b> {fatura.hasta.tam_ad}', styles['Normal']))
    story.append(Paragraph(f'<b>Telefon:</b> {fatura.hasta.telefon}', styles['Normal']))
    story.append(Spacer(1, 0.5*cm))

    # Kalemler tablosu
    tablo_verisi = [['Hizmet', 'Miktar', 'Birim Fiyat', 'Toplam']]
    for kalem in fatura.kalemler:
        tablo_verisi.append([
            kalem.get('aciklama', ''),
            str(kalem.get('miktar', 1)),
            f"{kalem.get('birim_fiyat', 0):.2f} ₺",
            f"{kalem.get('toplam', 0):.2f} ₺",
        ])

    tablo = Table(tablo_verisi, colWidths=[9*cm, 2*cm, 3.5*cm, 3.5*cm])
    tablo.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2563eb')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('ALIGN', (1, 0), (-1, -1), 'RIGHT'),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f3f4f6')]),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#d1d5db')),
        ('PADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(tablo)
    story.append(Spacer(1, 0.5*cm))

    # Özet
    ozet = [
        ['Toplam:', f'{fatura.toplam:.2f} ₺'],
        ['Ödenen:', f'{fatura.odenen:.2f} ₺'],
        ['Kalan:', f'{fatura.kalan:.2f} ₺'],
    ]
    ozet_tablo = Table(ozet, colWidths=[14*cm, 4*cm])
    ozet_tablo.setStyle(TableStyle([
        ('ALIGN', (1, 0), (1, -1), 'RIGHT'),
        ('FONTNAME', (0, 2), (-1, 2), 'Helvetica-Bold'),
        ('LINEABOVE', (0, 2), (-1, 2), 1, colors.black),
    ]))
    story.append(ozet_tablo)
    story.append(Spacer(1, 0.5*cm))
    story.append(Paragraph(f'Ödeme Yöntemi: {fatura.get_odeme_yontemi_display()}', styles['Normal']))
    story.append(Paragraph(f'Durum: {fatura.get_durum_display()}', styles['Normal']))

    doc.build(story)
    return buffer.getvalue()
