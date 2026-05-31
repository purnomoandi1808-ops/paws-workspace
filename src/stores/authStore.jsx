import { create } from 'zustand';
import { supabase } from '@/lib/supabase/client';

const useAuthStore = create((set) => ({}));

// Auto-init Supabase auth on import
(function initSupabase() {
  (async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        useAuthStore.setState({ user: session.user, isAuthenticated: true });
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        if (!profile.error) {
          useAuthStore.setState({ profile });
        }
      }
      useAuthStore.setState({ loading: false });
    } catch (err) {
      console.warn('[authStore] Init skipped (likely no tables yet):', err.message);
      useAuthStore.setState({ loading: false });
    }

    // Listen for auth changes
    supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        useAuthStore.setState({ user: session.user, isAuthenticated: true });
        try {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
          if (!profile.error) {
            useAuthStore.setState({ profile });
          }
        } catch {};
      } else {
        useAuthStore.setState({ user: null, profile: null, isAuthenticated: false });
      }
    });
  })();
})();

export default useAuthStore;
