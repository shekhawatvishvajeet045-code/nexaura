import { supabaseAdmin } from '../../config/database.js';
import { ConflictError, UnauthorizedError } from '../../utils/errors.js';
import type { RegisterInput, LoginInput, UpdateProfileInput } from './auth.schema.js';

export class AuthService {
  /**
   * Register a new user using Supabase Auth
   */
  async register(input: RegisterInput) {
    // Sign up with Supabase Auth
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: input.email,
      password: input.password,
      email_confirm: true, // Auto-confirm for API registration
      user_metadata: {
        name: input.name,
        role: input.role || 'contributor',
      },
    });

    if (authError) {
      if (authError.message.includes('already')) {
        throw new ConflictError('A user with this email already exists');
      }
      throw new Error(authError.message);
    }

    const user = authData.user;

    // Update profile with additional fields
    if (input.walletAddress || input.bio) {
      await supabaseAdmin
        .from('profiles')
        .update({
          wallet_address: input.walletAddress,
          bio: input.bio,
        })
        .eq('id', user.id);
    }

    // Sign in to get tokens
    const { data: session, error: signInError } = await supabaseAdmin.auth.signInWithPassword({
      email: input.email,
      password: input.password,
    });

    if (signInError) {
      throw new Error('Account created but login failed. Please try logging in.');
    }

    // Get profile
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    return {
      user: {
        id: user.id,
        email: user.email,
        name: profile?.name || input.name,
        role: profile?.role || 'contributor',
        walletAddress: profile?.wallet_address,
        tokenBalance: profile?.token_balance || 0,
        bio: profile?.bio,
        createdAt: user.created_at,
      },
      accessToken: session.session?.access_token,
      refreshToken: session.session?.refresh_token,
    };
  }

  /**
   * Authenticate a user with Supabase Auth
   */
  async login(input: LoginInput) {
    const { data, error } = await supabaseAdmin.auth.signInWithPassword({
      email: input.email,
      password: input.password,
    });

    if (error) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Get profile
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (profile && !profile.is_active) {
      throw new UnauthorizedError('Account has been deactivated');
    }

    return {
      user: {
        id: data.user.id,
        email: data.user.email,
        name: profile?.name,
        role: profile?.role || 'contributor',
        walletAddress: profile?.wallet_address,
        tokenBalance: profile?.token_balance || 0,
        avatar: profile?.avatar,
        bio: profile?.bio,
        createdAt: data.user.created_at,
      },
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      expiresIn: data.session.expires_in,
      expiresAt: data.session.expires_at,
    };
  }

  /**
   * Get user profile by ID
   */
  async getProfile(userId: string) {
    const { data: profile, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !profile) {
      throw new Error('User not found');
    }

    // Get counts
    const [devicesRes, txReceivedRes, txSentRes] = await Promise.all([
      supabaseAdmin.from('sensor_devices').select('*', { count: 'exact', head: true }).eq('owner_id', userId),
      supabaseAdmin.from('token_transactions').select('*', { count: 'exact', head: true }).eq('to_user_id', userId),
      supabaseAdmin.from('token_transactions').select('*', { count: 'exact', head: true }).eq('from_user_id', userId),
    ]);

    return {
      ...profile,
      _count: {
        devices: devicesRes.count || 0,
        receivedTransactions: txReceivedRes.count || 0,
        sentTransactions: txSentRes.count || 0,
      },
    };
  }

  /**
   * Update user profile
   */
  async updateProfile(userId: string, input: UpdateProfileInput) {
    const updateData: Record<string, unknown> = {};
    if (input.name) updateData.name = input.name;
    if (input.bio !== undefined) updateData.bio = input.bio;
    if (input.walletAddress !== undefined) updateData.wallet_address = input.walletAddress;
    if (input.avatar) updateData.avatar = input.avatar;

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update(updateData)
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      throw new Error('Failed to update profile');
    }

    return data;
  }

  /**
   * Refresh session using Supabase refresh token
   */
  async refreshToken(refreshToken: string) {
    const { data, error } = await supabaseAdmin.auth.refreshSession({
      refresh_token: refreshToken,
    });

    if (error || !data.session) {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    return {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      expiresIn: data.session.expires_in,
      expiresAt: data.session.expires_at,
    };
  }
}

export const authService = new AuthService();
