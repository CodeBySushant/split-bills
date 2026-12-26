const formatter = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

// 90000 -> "₹900.00"
export const formatPaise = (paise) => formatter.format(paise / 100);

// "900.5" -> 90050. It reads the digits as text, because decimal maths is not
// exact in JavaScript: 19.99 * 100 is 1998.9999999999998
export function rupeesToPaise(text) {
  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    throw new Error('Enter a valid amount, such as 900 or 900.50');
  }
  const [rupees, paise = ''] = text.split('.');
  return Number(rupees) * 100 + Number(paise.padEnd(2, '0'));
}
