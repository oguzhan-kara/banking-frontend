import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { accountAPI, transactionAPI } from '../services/api';
import toast from 'react-hot-toast';

function Dashboard() {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const username = localStorage.getItem('username');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [accountsRes, transactionsRes] = await Promise.all([
        accountAPI.getAll(),
        transactionAPI.getAll(),
      ]);
      setAccounts(accountsRes.data);
      setTransactions(transactionsRes.data.slice(0, 5)); // Son 5 işlem
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Veriler yüklenemedi!');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    toast.success('Çıkış yapıldı!');
    navigate('/');
  };

  const getTotalBalance = () => {
    return accounts.reduce((sum, acc) => sum + parseFloat(acc.balance), 0);
  };

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'DEPOSIT':
        return '💰';
      case 'WITHDRAWAL':
        return '💸';
      case 'TRANSFER':
        return '🔄';
      default:
        return '📝';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-2xl">Yükleniyor...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">🏦</span>
              <span className="text-xl font-bold text-gray-800">BankingCore</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-600">👤 {username}</span>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition"
              >
                Çıkış
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Total Balance Card */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl shadow-lg p-8 text-white mb-8">
          <p className="text-sm opacity-90 mb-2">Toplam Bakiye</p>
          <h2 className="text-4xl font-bold">
            ₺ {getTotalBalance().toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
          </h2>
        </div>

        {/* Accounts Grid */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-gray-800 mb-4">Hesaplarım</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {accounts.map((account) => (
              <div
                key={account.id}
                className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Hesap No</p>
                    <p className="text-xs font-mono text-gray-800">
                      {account.accountNumber.substring(0, 20)}...
                    </p>
                  </div>
                  <span className="text-2xl">{account.currency === 'TRY' ? '₺' : '$'}</span>
                </div>
                <div className="mb-4">
                  <p className="text-sm text-gray-600">Hesap Sahibi</p>
                  <p className="font-semibold text-gray-800">{account.ownerName}</p>
                </div>
                <div className="border-t pt-4">
                  <p className="text-2xl font-bold text-gray-800">
                    {parseFloat(account.balance).toLocaleString('tr-TR', { 
                      minimumFractionDigits: 2 
                    })} {account.currency}
                  </p>
                </div>
                <button
                  onClick={() => navigate('/transfer', { state: { fromAccountId: account.id } })}
                  className="mt-4 w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition"
                >
                  Transfer Yap
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-2xl font-bold text-gray-800">Son İşlemler</h3>
            <button
              onClick={() => navigate('/transactions')}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Tümünü Gör →
            </button>
          </div>
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            {transactions.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                Henüz işlem bulunmuyor
              </div>
            ) : (
              <div className="divide-y">
                {transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="p-4 hover:bg-gray-50 transition flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-4">
                      <span className="text-3xl">{getTransactionIcon(transaction.transactionType)}</span>
                      <div>
                        <p className="font-semibold text-gray-800">
                          {transaction.transactionType === 'DEPOSIT' && 'Para Yatırma'}
                          {transaction.transactionType === 'WITHDRAWAL' && 'Para Çekme'}
                          {transaction.transactionType === 'TRANSFER' && 'Transfer'}
                        </p>
                        <p className="text-sm text-gray-600">
                          {transaction.description || 'Açıklama yok'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-800">
                        ₺ {parseFloat(transaction.amount).toLocaleString('tr-TR', { 
                          minimumFractionDigits: 2 
                        })}
                      </p>
                      <p className="text-xs text-gray-500">{transaction.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;