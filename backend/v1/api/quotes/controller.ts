import { Request, Response } from 'express';
import { getUserAndClient } from '../helpers/getUserAndClient'; 

async function getQuotes(req: Request, res: Response): Promise<void> {
    try {
    const { supabase } = await getUserAndClient(req, res); 

    const {data: userSavedQuotes, error: quotesError} = await supabase
        .from('saved_quotes')
        .select('*'); // RLS should not allow any quotes that do not belong to the user 

        if (quotesError) {
            console.error('Error fetching quotes:', quotesError);
            res.status(500).json({ error: 'Failed to fetch quotes.' });
            return;
        }

        if (userSavedQuotes && userSavedQuotes.length > 0) {
            res.status(200).json({userSavedQuotes}); 
        } else {
            res.status(200).json({message: 'No quotes found for this user.'}); 
        }

    } catch(error) {
        console.error('Error in getQuotes:', error);
        res.status(500).json({ error: 'Failed to fetch quotes.' });
    }
}

 async function deleteQuote(req: Request, res: Response): Promise<void> { 
    try {
        const { supabase, userID } = await getUserAndClient(req, res);
        const deletedQuoteID = parseInt(req.params.id);  

        if (!deletedQuoteID || isNaN(deletedQuoteID)) {
            console.error('Invalid quote ID:', deletedQuoteID); 
            res.status(400).json({ error: 'Invalid quote ID selected for deletion.' });
            return; 
        }

        const { data: deletedQuoteData, error: deletionError } = await supabase
            .from('saved_quotes')
            .delete()
            .eq('user_id', userID)  
            .eq('id', deletedQuoteID) 
            .select(); 

        if (deletionError) {
            console.error(`Error deleting quote # ${deletedQuoteID}:`, deletionError);
            res.status(500).json({ error: 'Failed to delete quote.' });
            return; 
        } 

        if (deletedQuoteData.length === 0) {
            res.status(404).json({ error: `No quote found with ID #${deletedQuoteID} for this user.` });
                return;
        }

        res.status(200).json({ message: `Quote #${deletedQuoteID} successfully deleted`, deletedQuoteData});

    } catch(error) {
        console.error('Error in deleteQuote:', error);
        res.status(500).json({ error: 'Failed to delete quote.' });
    }
}

async function createQuote(req: Request, res: Response): Promise<void> {
    try {
    const { supabase, userID } = await getUserAndClient(req, res); 
            
    const { data: insertedData, error: insertError } = await supabase.from('saved_quotes').insert([
                {
                    user_id: userID, 
                    text: req.body.text, 
                    author: req.body.author ? req.body.author : 'Unknown',
                    tags: req.body.tags || [], 
                    notes: req.body.notes || ''
                }
            ]
        ).select(); 
        
        if (insertError) {
            console.error('Error creating quote:', insertError);
            res.status(500).json({ error: 'Failed to create quote.' });
            return; 
        }
        
        res.status(201).json({insertedData}); 
    } catch(error) {
        console.error('Error creating quote:', error);
        res.status(500).json({ error: 'Failed to create quote.' });
    }
        
}

async function editQuote(req: Request, res: Response): Promise<void> {
    try {
        const { supabase, userID } = await getUserAndClient(req, res);
        const editedQuoteID = parseInt(req.params.id);  

        if (!editedQuoteID || isNaN(editedQuoteID)) {
            console.error('Invalid quote ID:', editedQuoteID);
            res.status(400).json({ error: 'Invalid quote ID.' });
            return; 
        }
 
        const updatedFields: { [key: string]: string } = {}; 
        const potentialUpdatedFields = ['text', 'author', 'tags', 'notes'];
        
        for (const field of potentialUpdatedFields) {
            if (req.body[field] !== undefined && req.body[field] !== null) {
                updatedFields[field] = req.body[field]; 
            }
        }

        const { data: updatedData, error: updateError } = await supabase
            .from('saved_quotes')
            .update(updatedFields)
            .eq('user_id', userID)  
            .eq('id', editedQuoteID) 
            .select(); 

        if (updateError) {
            console.error('Error updating quote:', updateError);
            res.status(500).json({ error: 'Failed to edit quote.' });
            return; 
        } 

        if (!updatedData || updatedData.length === 0) {
            res.status(404).json({ error: `No quote found with ID #${editedQuoteID} for this user.` });
            return;
        }

        res.status(200).json({ updatedData });

    } catch(error) {
        console.error('Error in editQuote:', error);
        res.status(500).json({ error: 'Failed to edit quote.' });
    }
}


export { getQuotes, 
    createQuote, 
    deleteQuote, 
    editQuote
}; 