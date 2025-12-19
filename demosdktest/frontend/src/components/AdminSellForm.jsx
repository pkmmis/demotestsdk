import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import './AdminSellForm.css';

function AdminSellForm({ groupId, propertyId, groupName, propertyName, onDone }) {
  const { processSale } = useAuth();
  const [salePrice, setSalePrice] = useState('');
  const [deductions, setDeductions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  const addDeduction = () => {
    setDeductions([
      ...deductions,
      { type: 'other', amount: '', description: '' }
    ]);
  };

  const removeDeduction = (index) => {
    setDeductions(deductions.filter((_, i) => i !== index));
  };

  const updateDeduction = (index, field, value) => {
    const updated = [...deductions];
    updated[index] = { ...updated[index], [field]: value };
    setDeductions(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAlert(null);

    try {
      const salePriceNum = parseFloat(salePrice);
      if (isNaN(salePriceNum) || salePriceNum <= 0) {
        throw new Error('Please enter a valid sale price');
      }

      const result = processSale(groupId, propertyId, salePriceNum, deductions);

      if (result.ok) {
        setAlert({
          type: 'success',
          message: `Property sale processed successfully! Net proceeds: ₹${(parseInt(result.netProceeds) / 100).toLocaleString('en-IN')}`
        });

        // Reset form
        setSalePrice('');
        setDeductions([]);

        if (onDone) {
          setTimeout(() => {
            onDone();
          }, 2000);
        }
      } else {
        setAlert({
          type: 'error',
          message: result.error || 'Failed to process sale'
        });
      }
    } catch (error) {
      setAlert({
        type: 'error',
        message: error.message || 'Failed to process sale'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {alert && (
        <div className={`alert alert-${alert.type}`}>
          {alert.message}
        </div>
      )}

      {(groupName || propertyName) && (
        <div className="info-box" style={{ marginBottom: '20px' }}>
          {groupName && <p><strong>Group:</strong> {groupName}</p>}
          {propertyName && <p><strong>Property:</strong> {propertyName}</p>}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="salePrice">Sale Price (₹)</label>
        <input
          type="number"
          id="salePrice"
          value={salePrice}
          onChange={(e) => setSalePrice(e.target.value)}
          placeholder="Enter sale price in rupees"
          step="0.01"
          min="0"
          required
        />
      </div>

      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
          <label style={{ marginBottom: 0 }}>Deductions</label>
          <button
            type="button"
            onClick={addDeduction}
            className="btn btn-secondary"
            style={{ padding: '8px 16px', fontSize: '14px' }}
          >
            Add Deduction
          </button>
        </div>

        {deductions.length === 0 && (
          <p style={{ color: '#666', fontStyle: 'italic' }}>
            No deductions added. Click "Add Deduction" to add one.
          </p>
        )}

        {deductions.map((deduction, index) => (
          <div key={index} className="deduction-item">
            <div className="deduction-row">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Type</label>
                <select
                  value={deduction.type}
                  onChange={(e) => updateDeduction(index, 'type', e.target.value)}
                >
                  <option value="brokerage">Brokerage</option>
                  <option value="visiting">Visiting</option>
                  <option value="tax">Tax</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Amount (₹)</label>
                <input
                  type="number"
                  value={deduction.amount}
                  onChange={(e) => updateDeduction(index, 'amount', e.target.value)}
                  placeholder="Amount"
                  step="0.01"
                  min="0"
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Description</label>
                <input
                  type="text"
                  value={deduction.description}
                  onChange={(e) => updateDeduction(index, 'description', e.target.value)}
                  placeholder="Description (optional)"
                />
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => removeDeduction(index)}
                  className="btn btn-danger"
                  style={{ padding: '12px', fontSize: '14px' }}
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        type="submit"
        className="btn btn-primary"
        disabled={loading}
        style={{ width: '100%', marginTop: '20px' }}
      >
        {loading ? 'Processing...' : 'Process Sale'}
      </button>
    </form>
  );
}

export default AdminSellForm;

