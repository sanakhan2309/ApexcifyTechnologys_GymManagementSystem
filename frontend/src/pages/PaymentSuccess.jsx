import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const confirmPayment = async () => {
      try {
        await axios.post('http://localhost:5000/api/payments/confirm', 
          { sessionId },
          { headers: { Authorization: `Bearer ${user.token}` } }
        );
        
        // Update local storage user object to reflect active status
        const updatedUser = { ...user, subscription: { ...user.subscription, status: 'active' } };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        
        alert('Payment successful! Your subscription is now active.');
        window.location.href = '/dashboard'; // Force reload to update context
      } catch (error) {
        console.error('Payment confirmation failed:', error);
        alert('Payment confirmation failed. Please contact support.');
        navigate('/dashboard');
      }
    };

    if (sessionId && user) {
      confirmPayment();
    }
  }, [sessionId, user, navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4 text-gray-800">Processing Payment...</h1>
        <p className="text-gray-600">Please wait while we confirm your subscription.</p>
      </div>
    </div>
  );
};

export default PaymentSuccess;
