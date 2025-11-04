import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function App() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch('http://localhost:8000/reconcile')
      .then(res => res.json())
      .then(setData)
      .catch(console.error);
  }, []);

  if (!data) return <div className='text-center mt-10 text-gray-500'>Loading reconciliation data...</div>;

  const chartData = [
    { name: 'Eligible ITC', value: data.summary.eligible_itc },
    { name: 'Ineligible ITC', value: data.summary.ineligible_itc }
  ];

  return (
    <div className='min-h-screen bg-gray-50 p-6'>
      <h1 className='text-3xl font-bold text-center mb-6 text-blue-700'>GST Expense Ingest Dashboard</h1>
      <div className='grid md:grid-cols-3 gap-4 mb-8'>
        <div className='p-6 bg-white rounded-xl shadow text-center'>
          <p className='text-gray-500'>Total Invoices</p>
          <p className='text-2xl font-bold'>{data.summary.total_invoices}</p>
        </div>
        <div className='p-6 bg-green-50 rounded-xl shadow text-center'>
          <p className='text-green-600'>Eligible ITC</p>
          <p className='text-2xl font-bold text-green-800'>₹{data.summary.eligible_itc}</p>
        </div>
        <div className='p-6 bg-red-50 rounded-xl shadow text-center'>
          <p className='text-red-600'>Ineligible ITC</p>
          <p className='text-2xl font-bold text-red-800'>₹{data.summary.ineligible_itc}</p>
        </div>
      </div>
      <div className='bg-white p-6 rounded-xl shadow mb-8'>
        <h2 className='text-xl font-semibold mb-4'>ITC Overview</h2>
        <ResponsiveContainer width='100%' height={250}>
          <BarChart data={chartData}>
            <XAxis dataKey='name' />
            <YAxis />
            <Tooltip />
            <Bar dataKey='value' />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className='bg-white p-6 rounded-xl shadow'>
        <h2 className='text-xl font-semibold mb-4'>Vendor Insights</h2>
        <table className='w-full border-collapse'>
          <thead>
            <tr className='text-left text-gray-500 border-b'>
              <th className='p-2'>Vendor</th>
              <th className='p-2'>GSTIN</th>
              <th className='p-2'>Invoice No</th>
              <th className='p-2'>Tax</th>
              <th className='p-2'>Reason</th>
            </tr>
          </thead>
          <tbody>
            {data.details.map((item, i) => (
              <tr key={i} className='border-b hover:bg-gray-50'>
                <td className='p-2 font-medium'>{item.vendor}</td>
                <td className='p-2 text-gray-600'>{item.gstin}</td>
                <td className='p-2'>{item.invoice_no}</td>
                <td className='p-2'>₹{item.tax}</td>
                <td className={`p-2 ${item.reason.includes('not filed') ? 'text-red-600' : item.reason.includes('mismatch') ? 'text-yellow-600' : 'text-green-700'}`}>
                  {item.reason}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}