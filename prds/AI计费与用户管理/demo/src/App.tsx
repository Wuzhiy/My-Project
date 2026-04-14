import { useState } from 'react';

// ==========================================
// 1. Interfaces 定义
// ==========================================

export interface UserAccount {
  id: string;
  name: string;
  phone: string;
  organization?: string;
  freePointsBalance: number;    // 赠送积分余额
  rechargePointsBalance: number;// 充值积分余额
  totalRecharged: number;       // 累计充值
  lastGrantedDate?: string;     // 最后一次发放日期
  status: 0 | 1;                // 0停用 1启用
  createdAt: string;            // 账号创建时间
  updatedAt: string;            // 账号更新时间
}

export interface PointsRecord {
  recordId: string;
  userId: string;
  changedAmount: number;
  accountType: 1 | 2; // 1-赠送积分 2-充值积分
  bizType: 1 | 2 | 3 | 4 | 5; // 1发放 2充值 3图片 4文案 5回滚
  scenarioDesc: string;
  balanceSnapshot: number;
  createdTime: string;
}

// ==========================================
// 2. Mock 数据
// ==========================================

const MOCK_USERS: UserAccount[] = [
  { id: 'U001', name: '吴志颖', phone: '13800138000', organization: '产品部', freePointsBalance: 100, rechargePointsBalance: 500, totalRecharged: 1000, status: 1, createdAt: '2026-03-01 10:00:00', updatedAt: '2026-03-13 12:00:00', lastGrantedDate: '2026-03-13' },
  { id: 'U002', name: '张主管', phone: '13912345678', organization: '运营部', freePointsBalance: 0, rechargePointsBalance: 200, totalRecharged: 200, status: 1, createdAt: '2026-03-02 11:00:00', updatedAt: '2026-03-10 15:30:00' },
  { id: 'U003', name: '李实习', phone: '13799998888', organization: '设计部', freePointsBalance: 50, rechargePointsBalance: 0, totalRecharged: 0, status: 0, createdAt: '2026-03-05 09:15:00', updatedAt: '2026-03-05 09:15:00', lastGrantedDate: '2026-03-12' },
];

const MOCK_RECORDS: PointsRecord[] = [
  { recordId: 'R001', userId: 'U001', changedAmount: -20, accountType: 1, bizType: 3, scenarioDesc: '智能抠图抵扣', balanceSnapshot: 580, createdTime: '2026-03-13 10:15:00' },
  { recordId: 'R002', userId: 'U001', changedAmount: -5, accountType: 2, bizType: 4, scenarioDesc: '五点描述生成', balanceSnapshot: 600, createdTime: '2026-03-13 09:30:00' },
  { recordId: 'R003', userId: 'U001', changedAmount: 100, accountType: 1, bizType: 1, scenarioDesc: '每日自动补发', balanceSnapshot: 605, createdTime: '2026-03-13 00:00:00' },
];

// ==========================================
// 3. React 后台管理与个人中心视图组件
// ==========================================

export default function AIDemoApp() {
  const [activeTab, setActiveTab] = useState<'admin' | 'user'>('admin');
  const [users, setUsers] = useState<UserAccount[]>(MOCK_USERS);
  const [showRechargeModal, setShowRechargeModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserAccount | null>(null);
  const [rechargeInput, setRechargeInput] = useState('');

  // 渲染：管理员视角 - 用户列表
  const renderAdminView = () => (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">用户资产控制台</h2>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors flex items-center gap-2">
          <span>+</span> 新增账号
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm">
              <th className="p-4 font-medium rounded-tl-lg">账号信息</th>
              <th className="p-4 font-medium">所属组织</th>
              <th className="p-4 font-medium text-right">赠送积分余额</th>
              <th className="p-4 font-medium text-right">充值积分余额</th>
              <th className="p-4 font-medium text-right">充值累计</th>
              <th className="p-4 font-medium text-center">状态</th>
              <th className="p-4 font-medium text-center rounded-tr-lg">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="p-4">
                  <div className="font-medium text-gray-900">{u.name}</div>
                  <div className="text-gray-400 text-xs mt-0.5">{u.phone}</div>
                </td>
                <td className="p-4 text-gray-600">{u.organization || '-'}</td>
                <td className="p-4 text-right">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                    {u.freePointsBalance} 积分
                  </span>
                </td>
                <td className="p-4 text-right font-medium text-gray-900">{u.rechargePointsBalance}</td>
                <td className="p-4 text-right text-gray-500">{u.totalRecharged}</td>
                <td className="p-4 text-center">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${u.status === 1 ? 'bg-blue-50 text-blue-700' : 'bg-red-50 text-red-700'}`}>
                    {u.status === 1 ? '⚫ 正常启用' : '⚪ 限制停用'}
                  </span>
                </td>
                <td className="p-4 text-center">
                  <button 
                    onClick={() => { setSelectedUser(u); setShowRechargeModal(true); }}
                    className="text-blue-600 hover:text-blue-800 font-medium mr-3"
                    disabled={u.status === 0}
                  >
                    充值
                  </button>
                  <button className={`${u.status === 1 ? 'text-red-500 hover:text-red-700' : 'text-green-600 hover:text-green-800'} font-medium`}>
                    {u.status === 1 ? '停用' : '激活'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // 渲染：用户视角 - 个人中心
  const renderUserCenter = () => {
    const me = users[0]; // 默认当前登录展示第一个人
    return (
      <div className="space-y-6">
        {/* 资产概览卡片 */}
        <div className="bg-gradient-to-br from-indigo-900 to-blue-900 rounded-xl p-8 text-white shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-white opacity-5 blur-3xl"></div>
          <div className="relative z-10">
            <h2 className="text-blue-200 text-sm font-medium mb-1">我的可用积分余额 (总计)</h2>
            <div className="flex items-end gap-3 mb-6">
              <span className="text-5xl font-bold tracking-tight">{me.freePointsBalance + me.rechargePointsBalance}</span>
              <span className="text-blue-300 mb-2 font-medium">积分</span>
            </div>
            <div className="flex gap-8 border-t border-white/20 pt-6 mt-2">
              <div>
                <div className="text-blue-200 text-xs mb-1">赠送积分余额</div>
                <div className="text-xl font-semibold">{me.freePointsBalance}</div>
              </div>
              <div className="w-px bg-white/20"></div>
              <div>
                <div className="text-blue-200 text-xs mb-1">充值积分余额</div>
                <div className="text-xl font-semibold">{me.rechargePointsBalance}</div>
              </div>
            </div>
          </div>
        </div>

        {/* 流水记录 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 align-middle">积分变动流水记录</h3>
          <div className="space-y-4">
            {MOCK_RECORDS.map(record => (
              <div key={record.recordId} className="flex justify-between items-center p-4 rounded-lg bg-gray-50/80 hover:bg-gray-100 transition-colors border border-transparent hover:border-gray-200">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${record.changedAmount > 0 ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-500'}`}>
                    {record.changedAmount > 0 ? '+' : '-'}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 text-sm">{record.scenarioDesc}</div>
                    <div className="text-xs text-gray-500 mt-1 whitespace-nowrap">{record.createdTime} • 快照总额：{record.balanceSnapshot}</div>
                  </div>
                </div>
                <div className={`text-lg font-bold ${record.changedAmount > 0 ? 'text-green-600' : 'text-gray-800'}`}>
                  {record.changedAmount > 0 ? '+' : ''}{record.changedAmount}
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-6">
            <button className="text-sm text-gray-500 hover:text-blue-600 transition-colors">加载更多记录...</button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50/50 p-8 font-sans text-gray-900">
      <div className="max-w-6xl mx-auto">
        {/* Toggle 视角的 Tabs */}
        <div className="flex p-1 bg-gray-200 rounded-lg w-fit mb-8">
          <button 
            onClick={() => setActiveTab('admin')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'admin' ? 'bg-white shadow-sm text-blue-700' : 'text-gray-600 hover:text-gray-900'}`}
          >
            💻 管理员视图 (用户控制台)
          </button>
          <button 
            onClick={() => setActiveTab('user')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'user' ? 'bg-white shadow-sm text-blue-700' : 'text-gray-600 hover:text-gray-900'}`}
          >
            👤 商业用户视图 (个人中心)
          </button>
        </div>

        {/* 核心承载区 */}
        {activeTab === 'admin' ? renderAdminView() : renderUserCenter()}

        {/* 充值弹窗组件 */}
        {showRechargeModal && selectedUser && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                <h3 className="font-bold text-gray-800 text-lg">执行手工充值</h3>
                <button onClick={() => setShowRechargeModal(false)} className="text-gray-400 hover:text-gray-600 font-bold text-xl">&times;</button>
              </div>
              <div className="p-6 space-y-4 text-sm text-gray-700">
                <div className="bg-blue-50/50 p-3 rounded border border-blue-100">
                  正准备为 <strong className="text-blue-700">{selectedUser.name}</strong> 补充积分。该账户目前充值积分余额 <span className="font-bold">{selectedUser.rechargePointsBalance}</span> 积分。
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">充值积分额 (正整数)</label>
                  <input 
                    type="number" 
                    value={rechargeInput}
                    onChange={e => setRechargeInput(e.target.value)}
                    placeholder="例如: 1000"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-lg font-bold text-gray-900" 
                  />
                </div>
              </div>
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
                <button onClick={() => setShowRechargeModal(false)} className="px-4 py-2 rounded-lg font-medium text-gray-600 hover:bg-gray-100 transition-colors">取消</button>
                <button 
                  onClick={() => {
                    const newUsers = [...users];
                    const u = newUsers.find(x => x.id === selectedUser.id)!;
                    const v = parseInt(rechargeInput);
                    if(v > 0) {
                      u.rechargePointsBalance += v;
                      u.totalRecharged += v;
                    }
                    setUsers(newUsers);
                    setShowRechargeModal(false);
                  }} 
                  className="px-6 py-2 rounded-lg font-medium bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-500/20"
                >
                  确认入账
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
