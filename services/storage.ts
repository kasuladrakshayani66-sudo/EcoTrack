
import { createClient } from '@supabase/supabase-js';
import { User, WasteRequest, ChatMessage, UserRole } from '../types';

const SUPABASE_URL = 'https://aojgvuknsogfuitodunl.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvamd2dWtuc29nZnVpdG9kdW5sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEzOTQ4NTMsImV4cCI6MjA4Njk3MDg1M30.f0C8kOntlIMooeLpt8T_fQyChyUYXF41ZffQTs2Owb4';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export const storageService = {
  init: () => {
    // Supabase handles its own initialization
  },

  getUsers: async (): Promise<User[]> => {
    const { data, error } = await supabase.from('profiles').select('*');
    if (error) throw error;
    return data as User[];
  },

  updateUser: async (updatedUser: User) => {
    const { error } = await supabase
      .from('profiles')
      .update({
        name: updatedUser.name,
        phone: updatedUser.phone,
        address: updatedUser.address,
        eco_points: updatedUser.ecoPoints
      })
      .eq('id', updatedUser.id);
    if (error) throw error;
  },

  getRequests: async (): Promise<WasteRequest[]> => {
    const { data, error } = await supabase
      .from('waste_requests')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error("Fetch Requests Error:", error);
      return [];
    }
    
    return (data || []).map(r => ({
      id: r.id,
      userId: r.user_id,
      userName: r.user_name,
      phone: r.phone,
      address: r.address,
      wasteType: r.waste_type,
      preferredDate: r.preferred_date,
      preferredTime: r.preferred_time || '08:00 AM - 10:00 AM',
      imageUrl: r.image_url,
      status: r.status,
      createdAt: r.created_at,
      geminiAnalysis: r.gemini_analysis,
      driverInfo: r.driver_info
    })) as WasteRequest[];
  },

  saveRequest: async (request: WasteRequest) => {
    const payload = {
      user_id: request.userId,
      user_name: request.userName,
      phone: request.phone,
      address: request.address,
      waste_type: request.wasteType,
      preferred_date: request.preferredDate,
      preferred_time: request.preferredTime,
      image_url: request.imageUrl || null,
      status: request.status,
      gemini_analysis: request.geminiAnalysis || null
    };

    const { data, error } = await supabase
      .from('waste_requests')
      .insert([payload])
      .select();

    if (error) throw error;
    return data ? data[0] : null;
  },

  updateRequestStatus: async (id: string, status: string, driverInfo?: any) => {
    const updateData: any = { status };
    if (driverInfo) updateData.driver_info = driverInfo;

    const { error } = await supabase
      .from('waste_requests')
      .update(updateData)
      .eq('id', id);
    if (error) throw error;
  },

  getChats: async (userId?: string): Promise<ChatMessage[]> => {
    let query = supabase.from('chats').select('*').order('timestamp', { ascending: true });
    if (userId) query = query.eq('user_id', userId);
    
    const { data, error } = await query;
    if (error) throw error;
    
    return (data || []).map(c => ({
      id: c.id,
      userId: c.user_id,
      sender: c.sender,
      text: c.text,
      timestamp: c.timestamp,
      isRead: c.is_read,
      needs_human: c.needs_human
    })) as ChatMessage[];
  },

  saveChatMessage: async (msg: ChatMessage) => {
    const { error } = await supabase
      .from('chats')
      .insert([{
        user_id: msg.userId,
        sender: msg.sender,
        text: msg.text,
        is_read: msg.isRead,
        needs_human: msg.needsHuman
      }]);
    if (error) throw error;
  },

  setAuthUser: (user: User | null) => {
    if (user) {
      localStorage.setItem('ecotrack_auth_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('ecotrack_auth_user');
      supabase.auth.signOut();
    }
  },

  getAuthUser: async (): Promise<User | null> => {
    // 1. Check local storage first (allows Demo Admin to persist)
    const local = localStorage.getItem('ecotrack_auth_user');
    if (local) {
      const parsed = JSON.parse(local);
      // If it's a demo admin, return it immediately without hitting Supabase
      if (parsed.email === 'admin@smartcity.gov') return parsed;
    }

    // 2. Otherwise check Supabase Session
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return null;

    const { data: profile, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single();

    if (!profile || fetchError) {
      const meta = session.user.user_metadata;
      const newProfile = {
        id: session.user.id,
        name: meta.name || 'Citizen',
        email: session.user.email,
        phone: meta.phone || '',
        address: meta.address || '',
        role: meta.role || UserRole.RESIDENT,
        eco_points: 0
      };

      const { data: createdProfile, error: createError } = await supabase
        .from('profiles')
        .insert([newProfile])
        .select()
        .single();

      if (createError) return null;

      return {
        id: createdProfile.id,
        name: createdProfile.name,
        email: createdProfile.email,
        phone: createdProfile.phone,
        address: createdProfile.address,
        role: createdProfile.role,
        ecoPoints: createdProfile.eco_points
      } as User;
    }

    return {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      address: profile.address,
      role: profile.role,
      ecoPoints: profile.eco_points
    } as User;
  }
};
