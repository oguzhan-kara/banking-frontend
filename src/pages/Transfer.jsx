import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { accountAPI, transactionAPI } from '../services/api';
import toast from 'react-hot-toast';

function Transfer() {
  const navigate = useNavigate();
  const location = useLocation();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fromAccountId: location.state?.fromAccountId || '',
    toAccountId: '',
    amount: '',
    description: '',
  });

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const response = await accountAPI.getAll();
      setAccounts(response.data);
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Hesaplar yüklenemedi!');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.fromAccountId === formData.toAccountId) {
      toast.error('Aynı hesaba transfer yapamazsınız!');
      return;
    }

    if (parseFloat(formData.amount) <= 0) {
      toast.error('Geçerli bir miktar giriniz!');
      return;
    }

    setLoading(true);

    try {
      await transactionAPI.transfer({
        fromAccountId: parseInt(formData.fromAccountId),
        toAccountId: parseInt(formData.toAccountId),
        amount: parseFloat(formData.amount),
        description: formData.description,
      });

      toast.success('Transfer başarılı! 🎉');
      navigate('/dashboard');
    } catch (error) {
      console.error('Transfer error:', error);
      toast.error(error.response?.data?.message || 'Transfer başarısız!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-800"
            >
              <span>←</span>
              <span>Dashboard'a Dön</span>
            </button>
            <div className="flex items-center space-x-2">
              <span className="text-2xl">🏦</span>
              <span className="text-xl font-bold text-gray-800">BankingCore</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">
            💸 Para Transferi
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* From Account */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gönderen Hesap
              </label>
              <select
                name="fromAccountId"
                value={formData.fromAccountId}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Hesap seçiniz</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.ownerName} - ₺{parseFloat(account.balance).toLocaleString('tr-TR')}
                  </option>
                ))}
              </select>
            </div>

            {/* To Account */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Alıcı Hesap
              </label>
              <select
                name="toAccountId"
                value={formData.toAccountId}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Hesap seçiniz</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.ownerName} - {account.accountNumber.substring(0, 20)}...
                  </option>
                ))}
              </select>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Miktar (₺)
              </label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                required
                min="0.01"
                step="0.01"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="500.00"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Açıklama (Opsiyonel)
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ödeme açıklaması..."
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 rounded-lg font-semibold hover:from-blue-600 hover:to-purple-700 transition transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Transfer yapılıyor...' : '💸 Transfer Yap'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Transfer;