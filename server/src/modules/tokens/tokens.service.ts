import { supabaseAdmin } from '../../config/database.js';
import { parsePagination } from '../../utils/helpers.js';

export class TokenService {
  /**
   * Get user's token balance
   */
  async getBalance(userId: string) {
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('token_balance')
      .eq('id', userId)
      .single();

    // Get total earned
    const { data: earnedData } = await supabaseAdmin
      .from('token_transactions')
      .select('amount')
      .eq('to_user_id', userId)
      .eq('type', 'reward');

    const totalEarned = (earnedData || []).reduce((sum, tx) => sum + tx.amount, 0);

    // Get total spent
    const { data: spentData } = await supabaseAdmin
      .from('token_transactions')
      .select('amount')
      .eq('from_user_id', userId);

    const totalSpent = (spentData || []).reduce((sum, tx) => sum + tx.amount, 0);

    // Get transaction counts
    const [receivedRes, sentRes] = await Promise.all([
      supabaseAdmin.from('token_transactions').select('*', { count: 'exact', head: true }).eq('to_user_id', userId),
      supabaseAdmin.from('token_transactions').select('*', { count: 'exact', head: true }).eq('from_user_id', userId),
    ]);

    return {
      balance: profile?.token_balance || 0,
      totalEarned,
      totalSpent,
      totalTransactions: (receivedRes.count || 0) + (sentRes.count || 0),
    };
  }

  /**
   * Get user's transaction history
   */
  async getTransactions(userId: string, query: { page?: string; limit?: string; type?: string }) {
    const { page, limit, skip } = parsePagination(query);

    let dbQuery = supabaseAdmin
      .from('token_transactions')
      .select('*', { count: 'exact' })
      .or(`to_user_id.eq.${userId},from_user_id.eq.${userId}`);

    if (query.type) {
      dbQuery = dbQuery.eq('type', query.type);
    }

    dbQuery = dbQuery
      .order('created_at', { ascending: false })
      .range(skip, skip + limit - 1);

    const { data: transactions, count, error } = await dbQuery;

    if (error) {
      throw new Error('Failed to fetch transactions');
    }

    return { transactions: transactions || [], total: count || 0, page, limit };
  }

  /**
   * Get top contributors leaderboard
   */
  async getLeaderboard(limit = 20) {
    const { data: users } = await supabaseAdmin
      .from('profiles')
      .select('id, name, avatar, token_balance, role')
      .eq('is_active', true)
      .order('token_balance', { ascending: false })
      .limit(limit);

    // Enrich with submission and verification counts
    const ranked = await Promise.all(
      (users || []).map(async (user, index) => {
        // Get device IDs for this user
        const { data: devices } = await supabaseAdmin
          .from('sensor_devices')
          .select('id')
          .eq('owner_id', user.id);

        const deviceIds = (devices || []).map((d) => d.id);
        let submissionCount = 0;
        let verifiedCount = 0;

        if (deviceIds.length > 0) {
          // Count submissions
          const { count: subCount } = await supabaseAdmin
            .from('environmental_data')
            .select('*', { count: 'exact', head: true })
            .in('device_id', deviceIds);
          submissionCount = subCount || 0;

          // Count verified
          const { data: envData } = await supabaseAdmin
            .from('environmental_data')
            .select('id')
            .in('device_id', deviceIds);

          if (envData && envData.length > 0) {
            const dataIds = envData.map((e) => e.id);
            const { count: verCount } = await supabaseAdmin
              .from('validation_results')
              .select('*', { count: 'exact', head: true })
              .in('data_id', dataIds)
              .eq('status', 'verified');
            verifiedCount = verCount || 0;
          }
        }

        // Count devices
        const deviceCount = deviceIds.length;

        return {
          rank: index + 1,
          ...user,
          _count: { devices: deviceCount },
          submissionCount,
          verifiedCount,
        };
      })
    );

    return ranked;
  }
}

export const tokenService = new TokenService();
