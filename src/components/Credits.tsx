import React from 'react';
import { Gift, Users, Coins, History, Copy, Star, Zap, ShoppingCart } from 'lucide-react';
import { useCreditSystem } from '../hooks/useCreditSystem';
import { toast } from '@/hooks/use-toast';

interface CreditsProps {
  onNavigate?: (page: string) => void;
}

const Credits: React.FC<CreditsProps> = ({ onNavigate }) => {
  const { 
    credits, 
    inviteLink, 
    copyInviteLink, 
    transactions, 
    CREDIT_COSTS,
    canClaimDailyBonus,
    claimDailyBonus,
    lastDailyBonusTime
  } = useCreditSystem();

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('hi-IN');
  };

  const getNextBonusTime = () => {
    if (lastDailyBonusTime === 0) return 'Available now!';
    const nextBonus = lastDailyBonusTime + (24 * 60 * 60 * 1000);
    const now = Date.now();
    if (now >= nextBonus) return 'Available now!';
    
    const timeLeft = nextBonus - now;
    const hoursLeft = Math.floor(timeLeft / (60 * 60 * 1000));
    const minutesLeft = Math.floor((timeLeft % (60 * 60 * 1000)) / (60 * 1000));
    
    return `${hoursLeft}h ${minutesLeft}m left`;
  };

  const creditWays = [
    {
      icon: Users,
      title: 'Invite Friends',
      description: 'हर friend के 5 credits use करने पर 20 credits पाएं',
      action: 'Get Invite Link',
      gradient: 'from-purple-500 to-pink-500',
      available: true,
    },
    {
      icon: ShoppingCart,
      title: 'Buy Credits',
      description: 'Instant credits खरीदें secure payment से',
      action: 'Buy Now',
      gradient: 'from-green-500 to-blue-500',
      available: true,
      onClick: () => onNavigate?.('credit-store'),
    },
    {
      icon: Gift,
      title: 'Daily Bonus',
      description: 'रोज login करके 10 free credits पाएं',
      action: canClaimDailyBonus ? 'Claim 10 Credits' : getNextBonusTime(),
      gradient: 'from-blue-500 to-purple-500',
      available: canClaimDailyBonus,
      onClick: canClaimDailyBonus ? claimDailyBonus : undefined,
    },
  ];

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center">
          <Coins className="mr-3" size={32} />
          Credits & Rewards
        </h1>
        <p className="text-gray-300">
          Manage your credits और free credits earn करें
        </p>
      </div>

      {/* Current Credits */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-6 mb-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/80 text-sm">Available Credits</p>
            <p className="text-white text-4xl font-bold">{credits}</p>
            <p className="text-white/60 text-sm mt-1">Free monthly credits (125/month)</p>
          </div>
          <Zap className="text-white opacity-50" size={48} />
        </div>
      </div>

      {/* Daily Bonus Alert */}
      {canClaimDailyBonus && (
        <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-xl p-4 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Gift className="text-yellow-400 mr-3" size={24} />
              <div>
                <h3 className="text-white font-semibold">Daily Bonus Available! 🎁</h3>
                <p className="text-gray-300 text-sm">Claim your 10 free credits now!</p>
              </div>
            </div>
            <button
              onClick={claimDailyBonus}
              className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-medium px-4 py-2 rounded-lg transition-all"
            >
              Claim Now
            </button>
          </div>
        </div>
      )}

      {/* Quick Buy Credits Button */}
      <div className="mb-8">
        <button
          onClick={() => onNavigate?.('credit-store')}
          className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-semibold py-4 px-6 rounded-xl transition-all flex items-center justify-center space-x-3"
        >
          <ShoppingCart size={24} />
          <span className="text-lg">Buy More Credits - Starting ₹49</span>
        </button>
      </div>

      {/* Credit Costs */}
      <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6 mb-8">
        <h2 className="text-white text-xl font-semibold mb-4">Credit Costs</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="bg-blue-500/20 p-3 rounded-lg mb-2">
              <p className="text-blue-400 font-bold text-lg">{CREDIT_COSTS.textToImage}</p>
            </div>
            <p className="text-gray-300 text-sm">Text to Image</p>
          </div>
          <div className="text-center">
            <div className="bg-red-500/20 p-3 rounded-lg mb-2">
              <p className="text-red-400 font-bold text-lg">{CREDIT_COSTS.youtubeThumnail}</p>
            </div>
            <p className="text-gray-300 text-sm">YouTube Thumbnail</p>
          </div>
          <div className="text-center">
            <div className="bg-purple-500/20 p-3 rounded-lg mb-2">
              <p className="text-purple-400 font-bold text-lg">{CREDIT_COSTS.textToVideo}</p>
            </div>
            <p className="text-gray-300 text-sm">Text to Video</p>
          </div>
          <div className="text-center">
            <div className="bg-green-500/20 p-3 rounded-lg mb-2">
              <p className="text-green-400 font-bold text-lg">{CREDIT_COSTS.pythonCode}</p>
            </div>
            <p className="text-gray-300 text-sm">Python Code</p>
          </div>
        </div>
      </div>

      {/* Ways to Get Credits */}
      <div className="mb-8">
        <h2 className="text-white text-xl font-semibold mb-4">Credits कैसे पाएं</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {creditWays.map((way, index) => {
            const Icon = way.icon;
            return (
              <div
                key={index}
                className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6 hover:bg-gray-800/70 transition-all"
              >
                <div
                  className={`w-12 h-12 bg-gradient-to-r ${way.gradient} rounded-lg flex items-center justify-center mb-4`}
                >
                  <Icon className="text-white" size={24} />
                </div>
                <h3 className="text-white text-lg font-semibold mb-2">{way.title}</h3>
                <p className="text-gray-400 mb-4 text-sm">{way.description}</p>
                <button
                  onClick={way.onClick || (way.available ? copyInviteLink : undefined)}
                  disabled={!way.available}
                  className={`w-full py-2 px-4 rounded-lg font-medium text-sm transition-all ${
                    way.available
                      ? `bg-gradient-to-r ${way.gradient} text-white hover:opacity-90`
                      : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {way.action}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Invite Section */}
      <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 rounded-xl p-6 mb-8">
        <div className="flex items-center mb-4">
          <Users className="mr-3 text-orange-400" size={24} />
          <h2 className="text-white text-xl font-semibold">Invite Friends & Earn 🎉</h2>
        </div>
        <div className="mb-4">
          <p className="text-gray-300 mb-2">
            अपने friends को invite करें और 20 credits पाएं!
          </p>
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3">
            <p className="text-blue-300 text-sm">
              📋 <strong>कैसे काम करता है:</strong><br/>
              1. अपना invite link copy करें<br/>
              2. Friends को share करें<br/>
              3. जब वे 5 credits use करेंगे, आपको 20 credits मिलेंगे! 🎉
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <input
            type="text"
            value={inviteLink}
            readOnly
            className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white text-sm"
          />
          <button
            onClick={copyInviteLink}
            className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-4 py-2 rounded-lg font-medium flex items-center space-x-2"
          >
            <Copy size={16} />
            <span>Copy Link</span>
          </button>
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
        <div className="flex items-center mb-4">
          <History className="mr-3 text-blue-400" size={24} />
          <h2 className="text-white text-xl font-semibold">Transaction History</h2>
        </div>
        
        {transactions.length > 0 ? (
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {transactions.map((transaction, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      transaction.type === 'earn'
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {transaction.type === 'earn' ? '+' : '-'}
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">{transaction.reason}</p>
                    <p className="text-gray-400 text-xs">{formatDate(transaction.timestamp)}</p>
                  </div>
                </div>
                <div
                  className={`font-bold ${
                    transaction.type === 'earn' ? 'text-green-400' : 'text-red-400'
                  }`}
                >
                  {transaction.type === 'earn' ? '+' : '-'}{transaction.amount}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-400 py-8">
            <History size={48} className="mx-auto mb-4 opacity-50" />
            <p>No transactions yet</p>
            <p className="text-sm mt-1">Start using features to see your credit history</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Credits;
