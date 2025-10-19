import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { transactionAPI } from '../services/api';
import toast from 'react-hot-toast';

function Transactions() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    filterTransactions();
  }, [filter, transactions]);

  const fetchTransactions = async () => {
    try {
      const response = await transactionAPI.getAll();
      setTransactions(response.data);
      setFilteredTransactions(response.data);
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('İşlemler yüklenemedi!');
    } finally {
      setLoading(false);
    }
  };

  const filterTransactions = () => {
    if (filter === 'ALL') {
      setFilteredTransactions(transactions);
    } else {
      setFilteredTransactions(
        transactions.filter((t) => t.transactionType === filter)
      );
    }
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

  const getStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'FAILED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">
            📜 İşlem Geçmişi
          </h1>

          {/* Filters */}
          <div className="flex space-x-4 mb-6">
            <button
              onClick={() => setFilter('ALL')}
              className={`px-6 py-2 rounded-lg font-medium transition ${
                filter === 'ALL'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Tümü ({transactions.length})
            </button>
            <button
              onClick={() => setFilter('DEPOSIT')}
              className={`px-6 py-2 rounded-lg font-medium transition ${
                filter === 'DEPOSIT'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              💰 Para Yatırma
            </button>
            <button
              onClick={() => setFilter('WITHDRAWAL')}
              className={`px-6 py-2 rounded-lg font-medium transition ${
                filter === 'WITHDRAWAL'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              💸 Para Çekme
            </button>
            <button
              onClick={() => setFilter('TRANSFER')}
              className={`px-6 py-2 rounded-lg font-medium transition ${
                filter === 'TRANSFER'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              🔄 Transfer
            </button>
          </div>
        </div>

        {/* Transactions List */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          {filteredTransactions.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <p className="text-xl mb-2">İşlem bulunamadı</p>
              <p className="text-sm">Bu kategoride henüz işlem yok</p>
            </div>
          ) : (
            <div className="divide-y">
              {filteredTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="p-6 hover:bg-gray-50 transition"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <span className="text-4xl">
                        {getTransactionIcon(transaction.transactionType)}
                      </span>
                      <div>
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="font-semibold text-gray-800">
                            {transaction.transactionType === 'DEPOSIT' && 'Para Yatırma'}
                            {transaction.transactionType === 'WITHDRAWAL' && 'Para Çekme'}
                            {transaction.transactionType === 'TRANSFER' && 'Transfer'}
                          </h3>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                              transaction.status
                            )}`}
                          >
                            {transaction.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-1">
                          {transaction.description || 'Açıklama yok'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatDate(transaction.createdAt)}
                        </p>
                        {transaction.fromAccount && (
                          <p className="text-xs text-gray-500 mt-1">
                            Gönderen: {transaction.fromAccount.ownerName}
                          </p>
                        )}
                        {transaction.toAccount && (
                          <p className="text-xs text-gray-500">
                            Alıcı: {transaction.toAccount.ownerName}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-800">
                        ₺{' '}
                        {parseFloat(transaction.amount).toLocaleString('tr-TR', {
                          minimumFractionDigits: 2,
                        })}
                      </p>
                      {transaction.fromAccountBalanceBefore && (
                        <p className="text-xs text-gray-500 mt-1">
                          Önceki:{' '}
                          {parseFloat(transaction.fromAccountBalanceBefore).toLocaleString('tr-TR')}
                        </p>
                      )}
                      {transaction.fromAccountBalanceAfter && (
                        <p className="text-xs text-gray-500">
                          Sonraki:{' '}
                          {parseFloat(transaction.fromAccountBalanceAfter).toLocaleString('tr-TR')}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Transactions;