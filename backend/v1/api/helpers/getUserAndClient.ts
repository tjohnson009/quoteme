import { Request, Response } from 'express';
import { SupabaseClient } from '@supabase/supabase-js'; 
import { createSupabaseClient } from '../../../supabaseclient';

export async function getUserAndClient(req: Request, res: Response): Promise<{ supabase: SupabaseClient; userID: string; }> {

   const supabase = createSupabaseClient(req); 
   const token = req.headers.authorization?.replace('Bearer ', ''); 

   const { data: userData, error: userError } = await supabase.auth.getUser(token); 

    if (!userData || !userData.user) { 
        // keep the details from Supabase in the server log, not in the reply
        console.error('Error checking the login token:', userError);
        res.status(401).json({ error: "User not found." });
        return Promise.reject(new Error("User not found.")); 
    }

    return {
        supabase,
        userID: userData.user.id
    };

}
