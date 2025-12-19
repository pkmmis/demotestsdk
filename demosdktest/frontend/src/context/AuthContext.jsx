import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

// Mock users data
const MOCK_USERS = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@demo.com',
    password: 'admin123',
    role: 'admin'
  }
];

// Mock groups data
const MOCK_GROUPS = [
  {
    id: 'g1',
    name: 'Mumbai Property Investment',
    description: 'Investment group for Mumbai property',
    createdBy: '1',
    status: 'open',
    Properties: [
      {
        id: 'p1',
        name: 'Luxury Apartment in Bandra',
        description: '3 BHK apartment with sea view',
        address: 'Bandra West, Mumbai',
        purchase_price: 50000000, // 50 lakhs in paise
        status: 'owned'
      }
    ]
  }
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('demo_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [groups, setGroups] = useState(() => {
    const saved = localStorage.getItem('demo_groups');
    return saved ? JSON.parse(saved) : MOCK_GROUPS;
  });
  const [loading, setLoading] = useState(false);

  // Save to localStorage whenever user changes
  useEffect(() => {
    if (user) {
      localStorage.setItem('demo_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('demo_user');
    }
  }, [user]);

  // Save groups to localStorage
  useEffect(() => {
    localStorage.setItem('demo_groups', JSON.stringify(groups));
  }, [groups]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const foundUser = MOCK_USERS.find(u => u.email === email && u.password === password);
      if (!foundUser) {
        return { ok: false, error: 'Invalid credentials' };
      }

      const userData = { ...foundUser };
      delete userData.password; // Don't store password
      setUser(userData);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: 'Login failed' };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Check if user exists
      if (MOCK_USERS.find(u => u.email === email)) {
        return { ok: false, error: 'Email already registered' };
      }

      // First user = admin, others = user
      const isFirstUser = MOCK_USERS.length === 0;
      const newUser = {
        id: String(MOCK_USERS.length + 1),
        name,
        email,
        password,
        role: isFirstUser ? 'admin' : 'user'
      };

      MOCK_USERS.push(newUser);

      const userData = { ...newUser };
      delete userData.password;
      setUser(userData);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: 'Registration failed' };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
  };

  const createGroup = (name, description) => {
    const newGroup = {
      id: `g${Date.now()}`,
      name,
      description: description || '',
      createdBy: user.id,
      status: 'open',
      Properties: []
    };
    setGroups([newGroup, ...groups]);
    return newGroup;
  };

  const createProperty = (groupId, name, price, description, address) => {
    const group = groups.find(g => g.id === groupId);
    if (!group) return null;

    const newProperty = {
      id: `p${Date.now()}`,
      name,
      description: description || '',
      address: address || '',
      purchase_price: Math.round(price * 100), // Convert to paise
      status: 'owned'
    };

    group.Properties.push(newProperty);
    group.status = 'property_acquired';
    setGroups([...groups]);
    return newProperty;
  };

  const processSale = (groupId, propertyId, salePrice, deductions) => {
    const group = groups.find(g => g.id === groupId);
    if (!group) return { ok: false, error: 'Group not found' };

    const property = group.Properties.find(p => p.id === propertyId);
    if (!property) return { ok: false, error: 'Property not found' };

    // Convert to paise
    const salePricePaise = Math.round(salePrice * 100);
    const deductionsPaise = deductions
      .filter(d => d.amount && parseFloat(d.amount) > 0)
      .map(d => ({
        ...d,
        amount: Math.round(parseFloat(d.amount) * 100)
      }));

    const totalDeductions = deductionsPaise.reduce((sum, d) => sum + d.amount, 0);
    const netProceeds = salePricePaise - totalDeductions;

    // Update property
    property.sale_price = salePricePaise;
    property.sale_date = new Date().toISOString();
    property.status = 'sold';

    // Update group
    group.status = 'sold';

    setGroups([...groups]);

    return {
      ok: true,
      sale_price: salePricePaise.toString(),
      totalDeductions: totalDeductions.toString(),
      netProceeds: netProceeds.toString()
    };
  };

  const value = { 
    user, 
    groups, 
    loading, 
    login, 
    register, 
    logout, 
    createGroup,
    createProperty,
    processSale,
    setGroups
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

