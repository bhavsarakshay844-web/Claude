/* GS invoices: GST calculation, amount in words and the A4 PDF.
   Shared by the staff app (Call Diary) and the bill page that customers open from WhatsApp.
   An invoice is a plain object:
   {kind:'gst'|'bill'|'quote', tax (quote only: with GST), no, date, valid (quote), case, incl (rates include GST),
    party:{name,phone,addr,gstin,st}, shop:{name,addr,phone,email,gstin,upi,bank,terms,sign},
    lines:[{n (item), d (description), hsn, sn (serial nos.), q, u (unit), r (rate), ds (discount %), g (GST %)}],
    pay:[{a,d,m}], note, st:'ok'|'cancel', csig (customer signature, PNG data URL)} */
(function (G) {
  const r2 = x => Math.round((+x || 0) * 100) / 100;
  const STATES = {
    '01': 'Jammu and Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh', '05': 'Uttarakhand', '06': 'Haryana',
    '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh', '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh', '13': 'Nagaland',
    '14': 'Manipur', '15': 'Mizoram', '16': 'Tripura', '17': 'Meghalaya', '18': 'Assam', '19': 'West Bengal', '20': 'Jharkhand',
    '21': 'Odisha', '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat', '26': 'Dadra and Nagar Haveli and Daman and Diu',
    '27': 'Maharashtra', '29': 'Karnataka', '30': 'Goa', '31': 'Lakshadweep', '32': 'Kerala', '33': 'Tamil Nadu', '34': 'Puducherry',
    '35': 'Andaman and Nicobar Islands', '36': 'Telangana', '37': 'Andhra Pradesh', '38': 'Ladakh', '97': 'Other Territory'
  };
  const stOf = g => { const s = String(g || '').trim().slice(0, 2); return STATES[s] ? s : ''; };
  /* GSTIN: 15 characters in the right pattern, and the last one is the check character of the first 14 (catches typing mistakes) */
  const C36 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const gstinCheck = g => { let s = 0; for (let i = 0; i < 14; i++) { const p = C36.indexOf(g[i]) * (i % 2 ? 2 : 1); s += Math.floor(p / 36) + p % 36; } return C36[(36 - s % 36) % 36]; };
  const gstinFmt = g => /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(String(g || '').trim().toUpperCase());
  const okGstin = g => { const x = String(g || '').trim().toUpperCase(); return gstinFmt(x) && gstinCheck(x) === x[14]; };
  /* why a GSTIN is refused, in words */
  const gstinErr = g => { const x = String(g || '').trim().toUpperCase(); if (!x) return ''; if (x.length !== 15) return 'A GSTIN has 15 characters; this one has ' + x.length + '.';
    if (!gstinFmt(x)) return 'This is not a GSTIN (e.g. 27ABCDE1234F1Z5: 2-digit state code, PAN, 1, Z, check character).';
    if (gstinCheck(x) !== x[14]) return 'This GSTIN has a typing mistake: its last character should be ' + gstinCheck(x) + '. Check the number.'; return ''; };
  /* Indian financial year, April to March: 2026-12-15 -> "26-27" */
  const fyOf = d => { const y = +String(d).slice(0, 4), m = +String(d).slice(5, 7), s = m >= 4 ? y : y - 1; return String(s % 100).padStart(2, '0') + '-' + String((s + 1) % 100).padStart(2, '0'); };
  const TITLE = { gst: 'TAX INVOICE', bill: 'BILL', quote: 'QUOTATION' };
  const taxed = v => v.kind === 'gst' || (v.kind === 'quote' && !!v.tax);

  function calc(v) {
    const tax = taxed(v), shopSt = stOf(v.shop && v.shop.gstin) || (v.shop && v.shop.st) || '', partySt = (v.party && v.party.st) || stOf(v.party && v.party.gstin) || shopSt;
    const inter = tax && !!shopSt && !!partySt && partySt !== shopSt;
    const rates = {};
    const lines = (v.lines || []).map(l => {
      const q = +l.q || 0, r = +l.r || 0, g = tax ? (+l.g || 0) : 0, gross = q * r, disc = gross * (+l.ds || 0) / 100, net = gross - disc;
      const taxable = tax && v.incl ? net / (1 + g / 100) : net, gt = taxable * g / 100;
      if (tax) { const k = String(g); rates[k] = rates[k] || { g, taxable: 0, tax: 0 }; rates[k].taxable += taxable; rates[k].tax += gt; }
      return Object.assign({}, l, { q, r, g, gross, disc, taxable, gt, amt: taxable + gt });
    });
    const summary = Object.values(rates).sort((a, b) => a.g - b.g).map(x => {
      const t = r2(x.tax), c = inter ? 0 : r2(t / 2);
      return { g: x.g, taxable: r2(x.taxable), cgst: c, sgst: inter ? 0 : r2(t - c), igst: inter ? t : 0, tax: t };
    });
    const taxable = r2(lines.reduce((s, l) => s + l.taxable, 0)), taxAmt = r2(summary.reduce((s, x) => s + x.tax, 0));
    const disc = r2(lines.reduce((s, l) => s + l.disc, 0)), sub = r2(taxable + taxAmt), total = Math.round(sub), roff = r2(total - sub);
    const paid = r2((v.pay || []).reduce((s, p) => s + (+p.a || 0), 0)), cancelled = v.st === 'cancel';
    return {
      tax, inter, shopSt, partySt, lines, summary, taxable, disc, taxAmt, sub, total, roff, paid,
      cgst: r2(summary.reduce((s, x) => s + x.cgst, 0)), sgst: r2(summary.reduce((s, x) => s + x.sgst, 0)), igst: r2(summary.reduce((s, x) => s + x.igst, 0)),
      due: cancelled || v.kind === 'quote' ? 0 : Math.max(0, r2(total - paid))
    };
  }

  /* amount in words, Indian system: 125430.5 -> "One Lakh Twenty Five Thousand Four Hundred Thirty Rupees and Fifty Paise Only" */
  const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const two = n => n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
  const three = n => (n >= 100 ? ONES[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' : '') : '') + (n % 100 ? two(n % 100) : '');
  function intWords(n) {
    if (!n) return 'Zero';
    const parts = [], cr = Math.floor(n / 1e7), la = Math.floor(n / 1e5) % 100, th = Math.floor(n / 1e3) % 100, rest = n % 1000;
    if (cr) parts.push(intWords(cr) + ' Crore'); if (la) parts.push(two(la) + ' Lakh'); if (th) parts.push(two(th) + ' Thousand'); if (rest) parts.push(three(rest));
    return parts.join(' ');
  }
  function words(x) {
    const v = Math.round((+x || 0) * 100), r = Math.floor(v / 100), p = v % 100;
    return intWords(r) + ' Rupees' + (p ? ' and ' + two(p) + ' Paise' : '') + ' Only';
  }

  const NF = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money = x => NF.format(r2(x));
  const DF = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const fdate = s => { if (!/^\d{4}-\d\d-\d\d$/.test(s || '')) return ''; const [y, m, d] = s.split('-').map(Number); return DF.format(new Date(y, m - 1, d)); };
  const qtyTxt = q => (Math.round(q * 1000) / 1000).toString();

  /* the A4 PDF. J: jsPDF class; qr: the qrcode() generator (optional, for the UPI code) */
  function pdf(J, v, qr) {
    const k = calc(v), doc = new J({ unit: 'mm', format: 'a4' }), W = 210, H = 297, M = 12, RX = W - M;
    const S = v.shop || {}, P = v.party || {}, gst = k.tax;
    let y = 0;
    const T = (t, x, yy, o) => doc.text(Array.isArray(t) ? t : String(t), x, yy, o);
    const font = (st, sz) => { doc.setFont('helvetica', st); doc.setFontSize(sz); };
    const col = (r, g, b) => doc.setTextColor(r, g, b);
    const page = need => { if (y + need > H - 14) { doc.addPage(); y = 16; } };
    /* header band */
    doc.setFillColor(35, 72, 212); doc.rect(0, 0, W, 34, 'F'); col(255, 255, 255);
    font('bold', 18); T(S.name || 'Invoice', M, 13);
    font('normal', 8.5);
    const sub = [...(S.addr ? doc.splitTextToSize(S.addr, 120).slice(0, 2) : []), [S.phone && 'Phone: ' + S.phone, S.email].filter(Boolean).join('   ')].filter(Boolean);
    if (sub.length) T(sub, M, 19);
    if (gst && S.gstin) { font('bold', 9); T('GSTIN: ' + S.gstin + (k.shopSt ? '   State: ' + STATES[k.shopSt] + ' (' + k.shopSt + ')' : ''), M, 19 + sub.length * 3.8 + 0.5); }
    font('bold', 15); T(TITLE[v.kind] || 'INVOICE', RX, 13, { align: 'right' });
    font('normal', 8.5); if (v.kind === 'gst') T('Original for recipient', RX, 18, { align: 'right' });
    col(22, 24, 31); y = 42;
    /* invoice details (right) and bill to (left) */
    const det = [[v.kind === 'quote' ? 'Quotation no.' : v.kind === 'bill' ? 'Bill no.' : 'Invoice no.', v.no || 'Draft'], ['Date', fdate(v.date)]];
    if (v.kind === 'quote' && v.valid) det.push(['Valid till', fdate(v.valid)]);
    if (v.case) det.push(['Case no.', v.case]);
    if (gst) det.push(['Place of supply', k.partySt ? STATES[k.partySt] + ' (' + k.partySt + ')' : '-']);
    font('bold', 9.5); col(90, 94, 107); T(v.kind === 'quote' ? 'QUOTATION FOR' : 'BILL TO', M, y); col(22, 24, 31);
    let ly = y + 5.5; font('bold', 11); T(doc.splitTextToSize(P.name || '-', 100).slice(0, 2), M, ly); ly += 5.2 * Math.min(2, doc.splitTextToSize(P.name || '-', 100).length);
    font('normal', 9.5);
    const pl = [...(P.addr ? doc.splitTextToSize(P.addr, 100).slice(0, 3) : []), P.phone && 'Phone: ' + P.phone, gst && P.gstin && 'GSTIN: ' + P.gstin, gst && k.partySt && 'State: ' + STATES[k.partySt] + ' (' + k.partySt + ')'].filter(Boolean);
    if (pl.length) { T(pl, M, ly); ly += pl.length * 4.3; }
    let ry = y; det.forEach(([a, b]) => { font('normal', 9.5); col(90, 94, 107); T(a, 128, ry); col(22, 24, 31); font('bold', 9.5); T(String(b), RX, ry, { align: 'right' }); ry += 5.2; });
    y = Math.max(ly, ry) + 3;
    /* items table */
    const anyDisc = k.lines.some(l => l.disc > 0);
    const C = gst
      ? [['#', 7, 'l'], ['Item / description', anyDisc ? 58 : 70, 'l'], ['HSN/SAC', 17, 'l'], ['Qty', 11, 'r'], [v.incl ? 'Rate (incl.)' : 'Rate', 21, 'r'], ...(anyDisc ? [['Disc.', 12, 'r']] : []), ['Taxable', 20, 'r'], ['GST', 11, 'r'], ['Amount', 0, 'r']]
      : [['#', 8, 'l'], ['Item / description', anyDisc ? 92 : 106, 'l'], ['Qty', 14, 'r'], ['Rate', 24, 'r'], ...(anyDisc ? [['Disc.', 14, 'r']] : []), ['Amount', 0, 'r']];
    let x = M; const X = C.map(c => { const s = x; x += c[1]; return s; }); C[C.length - 1][1] = RX - X[X.length - 1];
    const cx = i => C[i][2] === 'r' ? X[i] + C[i][1] - 1.5 : X[i] + 1.5;
    const headRow = () => { doc.setFillColor(230, 235, 255); doc.rect(M, y, W - 2 * M, 7.5, 'F'); font('bold', 8.5); C.forEach((c, i) => T(c[0], cx(i), y + 5, { align: c[2] === 'r' ? 'right' : 'left' })); y += 11; };
    headRow();
    k.lines.forEach((l, i) => {
      const di = 1, desc = [l.n || 'Item', ...(l.d ? doc.splitTextToSize(l.d, C[di][1] - 3) : []), ...(l.sn ? doc.splitTextToSize('S/N: ' + l.sn, C[di][1] - 3) : [])];
      font('normal', 9); const wr = doc.splitTextToSize(desc[0], C[di][1] - 3), rest = desc.slice(1);
      const h = (wr.length + rest.length) * 4 + 2.5; page(h + 2); if (y === 16) headRow();
      const vals = gst
        ? [String(i + 1), null, l.hsn || '', qtyTxt(l.q) + (l.u ? ' ' + l.u : ''), money(l.r), ...(anyDisc ? [l.ds ? l.ds + '%' : ''] : []), money(l.taxable), l.g + '%', money(l.amt)]
        : [String(i + 1), null, qtyTxt(l.q) + (l.u ? ' ' + l.u : ''), money(l.r), ...(anyDisc ? [l.ds ? l.ds + '%' : ''] : []), money(l.amt)];
      vals.forEach((t, j) => { if (j === di) return; font('normal', 9); T(t, cx(j), y, { align: C[j][2] === 'r' ? 'right' : 'left' }); });
      font('bold', 9); T(wr, cx(di), y); if (rest.length) { font('normal', 8); col(90, 94, 107); T(rest, cx(di), y + wr.length * 4); col(22, 24, 31); }
      y += h; doc.setDrawColor(225, 225, 225); doc.line(M, y - 3, RX, y - 3);
    });
    y += 1;
    /* totals (right) */
    const tot = [];
    if (gst) { tot.push(['Taxable value', k.taxable]); if (k.inter) tot.push(['IGST', k.igst]); else { tot.push(['CGST', k.cgst]); tot.push(['SGST', k.sgst]); } }
    else if (k.disc) tot.push(['Sub total', k.sub + 0]);
    if (k.roff) tot.push(['Round off', k.roff]);
    page(tot.length * 5.5 + 30);
    const ty0 = y; let ty = y;
    tot.forEach(([a, b]) => { font('normal', 9.5); T(a, 140, ty); T((b < 0 ? '-' : '') + money(Math.abs(b)), RX - 1.5, ty, { align: 'right' }); ty += 5.2; });
    doc.setFillColor(35, 72, 212); doc.rect(136, ty - 3.6, RX - 136, 8, 'F'); col(255, 255, 255); font('bold', 11);
    T('Total', 140, ty + 1.8); T('Rs. ' + money(k.total), RX - 1.5, ty + 1.8, { align: 'right' }); col(22, 24, 31); ty += 10;
    if (v.kind !== 'quote') {
      font('normal', 9.5); T('Received', 140, ty); T(money(k.paid), RX - 1.5, ty, { align: 'right' }); ty += 5.2;
      font('bold', 10); if (k.due) col(179, 38, 30); T(k.due ? 'Balance due' : 'Fully paid', 140, ty); T(money(k.due), RX - 1.5, ty, { align: 'right' }); col(22, 24, 31); ty += 6;
    }
    /* left: amount in words and the GST summary */
    let wy = ty0; font('bold', 9); col(90, 94, 107); T('Amount in words', M, wy); col(22, 24, 31); font('normal', 9.5);
    const ww = doc.splitTextToSize(words(k.total), 118); T(ww, M, wy + 4.6); wy += 4.6 + ww.length * 4.3 + 3;
    if (gst && k.summary.length) {
      const sc = k.inter ? [['GST rate', 0], ['Taxable', 34], ['IGST', 62], ['Total tax', 92]] : [['GST rate', 0], ['Taxable', 28], ['CGST', 52], ['SGST', 74], ['Total tax', 96]];
      doc.setFillColor(242, 244, 250); doc.rect(M, wy - 3.8, 120, 6, 'F'); font('bold', 8.5);
      sc.forEach(([h, o], i) => T(h, M + 2 + o + (i ? 18 : 0), wy, i ? { align: 'right' } : {})); wy += 5;
      font('normal', 8.5);
      k.summary.forEach(s => { const vals = k.inter ? [s.g + '%', money(s.taxable), money(s.igst), money(s.tax)] : [s.g + '%', money(s.taxable), money(s.cgst), money(s.sgst), money(s.tax)]; sc.forEach(([, o], i) => T(vals[i], M + 2 + o + (i ? 18 : 0), wy, i ? { align: 'right' } : {})); wy += 4.4; });
      if (!k.inter) { font('normal', 7.5); col(90, 94, 107); T('CGST and SGST are each half of the GST rate.', M + 2, wy); col(22, 24, 31); wy += 4; }
    }
    y = Math.max(ty, wy) + 2;
    /* payments received */
    if (v.kind !== 'quote' && (v.pay || []).length) {
      page(8 + v.pay.length * 4.6); font('bold', 9); col(90, 94, 107); T('Payments received', M, y); col(22, 24, 31); y += 4.8; font('normal', 9);
      v.pay.forEach(p => { T(fdate(p.d) + '  ·  ' + (p.m === 'upi' ? 'UPI' : p.m === 'bank' ? 'Bank' : p.m === 'card' ? 'Card' : p.m === 'cheque' ? 'Cheque' : 'Cash'), M, y); T('Rs. ' + money(p.a), M + 80, y, { align: 'right' }); y += 4.6; });
      y += 2;
    }
    if (v.note) { const nl = doc.splitTextToSize(v.note, W - 2 * M); page(nl.length * 4.3 + 6); font('bold', 9); col(90, 94, 107); T('Note', M, y); col(22, 24, 31); font('normal', 9); T(nl, M, y + 4.6); y += 4.6 + nl.length * 4.3 + 2; }
    /* bank, UPI code, terms, signatures */
    page(48);
    const by = y; let bly = y;
    const upi = S.upi && k.due > 0 && v.kind !== 'quote' && qr;
    let qx = M;
    if (upi) {
      try {
        const url = 'upi://pay?pa=' + encodeURIComponent(S.upi) + '&pn=' + encodeURIComponent(S.name || 'Shop') + '&am=' + k.due.toFixed(2) + '&cu=INR&tn=' + encodeURIComponent((v.no || '').slice(0, 40));
        const q = qr(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(), size = 30, cell = size / n; doc.setFillColor(0, 0, 0);
        for (let r = 0; r < n; r++) { let c = 0; while (c < n) { if (q.isDark(r, c)) { let e = c; while (e + 1 < n && q.isDark(r, e + 1)) e++; doc.rect(M + c * cell, by + r * cell, (e - c + 1) * cell + .05, cell + .05, 'F'); c = e + 1; } else c++; } }
        font('bold', 8); T('Scan to pay Rs. ' + money(k.due), M + size / 2, by + size + 4, { align: 'center' }); font('normal', 7.5); T(S.upi, M + size / 2, by + size + 7.6, { align: 'center' });
        qx = M + size + 5; bly = by + size + 9;
      } catch (e) { /* no code */ }
    }
    let bx = qx, byy = by;
    if (S.bank) { font('bold', 9); col(90, 94, 107); T('Bank details', bx, byy + 2); col(22, 24, 31); font('normal', 8.5); const bl = doc.splitTextToSize(S.bank, 75).slice(0, 5); T(bl, bx, byy + 6.5); byy += 6.5 + bl.length * 3.9; }
    if (S.upi && !upi && v.kind !== 'quote') { font('normal', 8.5); T('UPI: ' + S.upi, bx, byy + 3); byy += 5; }
    bly = Math.max(bly, byy + 2);
    /* signatures (right) */
    font('normal', 9); T('For ' + (S.name || 'the shop'), RX, by + 2, { align: 'right' });
    if (v.csig && /^data:image\/png/.test(v.csig)) { try { doc.addImage(v.csig, 'PNG', 132, by + 5, 32, 14); font('normal', 7.5); col(90, 94, 107); T('Customer signature', 148, by + 23, { align: 'center' }); col(22, 24, 31); } catch (e) { } }
    font('normal', 8.5); doc.setDrawColor(150, 150, 150); doc.line(RX - 40, by + 21, RX, by + 21); T((S.sign ? S.sign + ', ' : '') + 'Authorised signatory', RX, by + 25, { align: 'right' });
    y = Math.max(bly, by + 29) + 2;
    if (S.terms) { const tl = doc.splitTextToSize(S.terms, W - 2 * M).slice(0, 8); page(tl.length * 3.8 + 6); font('bold', 8.5); col(90, 94, 107); T('Terms and conditions', M, y); font('normal', 8); T(tl, M, y + 4.2); col(22, 24, 31); y += 4.2 + tl.length * 3.8 + 2; }
    font('normal', 7.5); col(120, 124, 135); T('This is a computer generated ' + (v.kind === 'quote' ? 'quotation' : v.kind === 'bill' ? 'bill' : 'invoice') + '.', W / 2, H - 8, { align: 'center' }); col(22, 24, 31);
    if (v.st === 'cancel') { const n = doc.getNumberOfPages(); for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setTextColor(220, 50, 40); doc.setFont('helvetica', 'bold'); doc.setFontSize(60); doc.text('CANCELLED', W / 2, H / 2, { align: 'center', angle: 30 }); } }
    return doc.output('blob');
  }

  G.GSInv = { STATES, stOf, okGstin, gstinErr, fyOf, TITLE, taxed, calc, words, money, fdate, pdf, r2 };
})(window);
