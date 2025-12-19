import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AdminSellForm from '../components/AdminSellForm';

function DashboardPage() {
  const { user, logout, groups, createGroup, createProperty, setGroups } = useAuth();
  const navigate = useNavigate();
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDescription, setNewGroupDescription] = useState('');
  const [newPropertyName, setNewPropertyName] = useState('');
  const [newPropertyPrice, setNewPropertyPrice] = useState('');
  const [newPropertyDescription, setNewPropertyDescription] = useState('');
  const [newPropertyAddress, setNewPropertyAddress] = useState('');
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  const handleCreateGroup = (e) => {
    e.preventDefault();
    if (!newGroupName.trim()) {
      setError('Group name is required');
      return;
    }
    const group = createGroup(newGroupName.trim(), newGroupDescription.trim());
    setSelectedGroup(group);
    setNewGroupName('');
    setNewGroupDescription('');
    setError('');
  };

  const handleGroupSelect = (group) => {
    setSelectedGroup(group);
    setSelectedProperty(null);
    setError('');
  };

  const handlePropertySelect = (property) => {
    setSelectedProperty(property);
  };

  const handleCreateProperty = (e) => {
    e.preventDefault();
    if (!newPropertyName.trim() || !newPropertyPrice) {
      setError('Property name and price are required');
      return;
    }
    const property = createProperty(
      selectedGroup.id,
      newPropertyName.trim(),
      parseFloat(newPropertyPrice),
      newPropertyDescription.trim(),
      newPropertyAddress.trim()
    );
    if (property) {
      // Reload selected group
      const updatedGroup = groups.find(g => g.id === selectedGroup.id);
      setSelectedGroup(updatedGroup);
      setSelectedProperty(property);
      setNewPropertyName('');
      setNewPropertyPrice('');
      setNewPropertyDescription('');
      setNewPropertyAddress('');
      setError('');
    }
  };

  const handleProcessSale = () => {
    if (selectedGroup && selectedProperty) {
      setShowForm(true);
    } else {
      alert('Please select a group and property');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  if (showForm && selectedGroup && selectedProperty) {
    return (
      <div className="container">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h1>Process Property Sale</h1>
            <button onClick={() => setShowForm(false)} className="btn btn-secondary">
              Back
            </button>
          </div>

          <div className="info-box">
            <p><strong>Group:</strong> {selectedGroup.name}</p>
            <p><strong>Property:</strong> {selectedProperty.name}</p>
          </div>

          <AdminSellForm
            groupId={selectedGroup.id}
            propertyId={selectedProperty.id}
            groupName={selectedGroup.name}
            propertyName={selectedProperty.name}
            onDone={() => {
              setShowForm(false);
              setSelectedGroup(null);
              setSelectedProperty(null);
              // Reload groups
              const updatedGroups = groups.map(g => {
                if (g.id === selectedGroup.id) {
                  return { ...g, status: 'sold' };
                }
                return g;
              });
              setGroups(updatedGroups);
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h1>Admin Dashboard</h1>
            <p style={{ marginTop: '5px', color: '#666' }}>
              Welcome{user ? `, ${user.name}` : ''}!
            </p>
          </div>
          <button className="btn btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div style={{ marginTop: '20px' }}>
          <h2>Select Group</h2>

          {groups.length === 0 ? (
            <p style={{ color: '#666', marginTop: '15px' }}>No groups yet. Create your first group.</p>
          ) : (
            <div style={{ marginTop: '15px' }}>
              {groups.map((g) => (
                <div
                  key={g.id}
                  className="deduction-item"
                  style={{
                    marginBottom: '10px',
                    cursor: 'pointer',
                    backgroundColor: selectedGroup?.id === g.id ? '#e7f3ff' : '#f8f9fa',
                    border: selectedGroup?.id === g.id ? '2px solid #667eea' : '1px solid #e0e0e0'
                  }}
                  onClick={() => handleGroupSelect(g)}
                >
                  <div>
                    <strong>{g.name}</strong>
                    {g.description && (
                      <div style={{ fontSize: '14px', color: '#666', marginTop: '5px' }}>{g.description}</div>
                    )}
                    <div style={{ fontSize: '12px', color: '#999', marginTop: '5px' }}>
                      Status: {g.status} | Properties: {g.Properties?.length || 0}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleCreateGroup} style={{ marginTop: '20px', marginBottom: '20px' }}>
            <div className="form-group">
              <label htmlFor="groupName">Create New Group</label>
              <input
                type="text"
                id="groupName"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="Enter group name"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="groupDescription">Description (optional)</label>
              <input
                type="text"
                id="groupDescription"
                value={newGroupDescription}
                onChange={(e) => setNewGroupDescription(e.target.value)}
                placeholder="Enter group description"
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Create Group
            </button>
          </form>
        </div>

        {selectedGroup && (
          <div style={{ marginTop: '30px', borderTop: '2px solid #e0e0e0', paddingTop: '20px' }}>
            <h2>Property Management - {selectedGroup.name}</h2>
            
            {/* Create Property Form */}
            <form onSubmit={handleCreateProperty} style={{ marginTop: '15px', marginBottom: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
              <h3 style={{ marginBottom: '15px', fontSize: '18px' }}>Create New Property</h3>
              <div className="form-group">
                <label htmlFor="propertyName">Property Name *</label>
                <input
                  type="text"
                  id="propertyName"
                  value={newPropertyName}
                  onChange={(e) => setNewPropertyName(e.target.value)}
                  placeholder="Enter property name"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="propertyPrice">Purchase Price (₹) *</label>
                <input
                  type="number"
                  id="propertyPrice"
                  value={newPropertyPrice}
                  onChange={(e) => setNewPropertyPrice(e.target.value)}
                  placeholder="Enter purchase price in rupees"
                  step="0.01"
                  min="0"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="propertyAddress">Address</label>
                <input
                  type="text"
                  id="propertyAddress"
                  value={newPropertyAddress}
                  onChange={(e) => setNewPropertyAddress(e.target.value)}
                  placeholder="Enter property address (optional)"
                />
              </div>
              <div className="form-group">
                <label htmlFor="propertyDescription">Description</label>
                <textarea
                  id="propertyDescription"
                  value={newPropertyDescription}
                  onChange={(e) => setNewPropertyDescription(e.target.value)}
                  placeholder="Enter property description (optional)"
                  rows="3"
                  style={{ width: '100%', padding: '12px', border: '2px solid #e0e0e0', borderRadius: '8px', fontSize: '16px' }}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Create Property
              </button>
            </form>

            {/* Select Property */}
            <h3 style={{ marginTop: '20px', marginBottom: '15px' }}>Select Property</h3>
            {selectedGroup.Properties && selectedGroup.Properties.length > 0 ? (
              <div style={{ marginTop: '15px' }}>
                {selectedGroup.Properties.map((prop) => (
                  <div
                    key={prop.id}
                    className="deduction-item"
                    style={{
                      marginBottom: '10px',
                      cursor: 'pointer',
                      backgroundColor: selectedProperty?.id === prop.id ? '#e7f3ff' : '#f8f9fa',
                      border: selectedProperty?.id === prop.id ? '2px solid #667eea' : '1px solid #e0e0e0'
                    }}
                    onClick={() => handlePropertySelect(prop)}
                  >
                    <div>
                      <strong>{prop.name}</strong>
                      {prop.description && (
                        <div style={{ fontSize: '14px', color: '#666', marginTop: '5px' }}>{prop.description}</div>
                      )}
                      {prop.address && (
                        <div style={{ fontSize: '13px', color: '#888', marginTop: '5px' }}>📍 {prop.address}</div>
                      )}
                      <div style={{ fontSize: '12px', color: '#999', marginTop: '5px' }}>
                        Status: <strong>{prop.status}</strong> | 
                        Purchase Price: ₹{prop.purchase_price ? (prop.purchase_price / 100).toLocaleString('en-IN') : 'N/A'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#666', marginTop: '15px' }}>No properties in this group yet. Create your first property above.</p>
            )}

            {selectedProperty && (
              <div style={{ marginTop: '20px' }}>
                <button
                  onClick={handleProcessSale}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '15px', fontSize: '16px' }}
                >
                  Process Sale
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default DashboardPage;

