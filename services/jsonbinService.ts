import type { Student } from '../types';

const API_KEY = '$2a$10$vLLbn3n5F2bGZttONpUaXOs5lKhmbKI3VQEtp0iemtWJrr5/VWOO2';
const BIN_ID_STORAGE_KEY = 'pulseai_jsonbin_id';

const headers = {
    'Content-Type': 'application/json',
    'X-Master-Key': API_KEY,
    'X-Bin-Private': 'true',
};

const getBinId = (): string | null => {
    return localStorage.getItem(BIN_ID_STORAGE_KEY);
};

const setBinId = (binId: string): void => {
    localStorage.setItem(BIN_ID_STORAGE_KEY, binId);
};

const clearBinId = (): void => {
    localStorage.removeItem(BIN_ID_STORAGE_KEY);
};

/**
 * Creates a new bin with the provided data and stores its ID in localStorage.
 * @param students The initial array of students to save.
 * @returns The array of students that was saved.
 */
const createBin = async (students: Student[]): Promise<Student[]> => {
    try {
        const response = await fetch('https://api.jsonbin.io/v3/b', {
            method: 'POST',
            headers,
            body: JSON.stringify(students),
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Failed to create bin: ${errorData.message}`);
        }
        const result = await response.json();
        const newBinId = result.metadata.id;
        if (!newBinId) {
            throw new Error("Bin created, but no ID was returned.");
        }
        setBinId(newBinId);
        console.log(`JSONBin: New bin created with ID: ${newBinId}`);
        return students;
    } catch (error) {
        console.error("Error creating new bin:", error);
        throw error;
    }
};

/**
 * Fetches the list of students from the stored JSONBin.io bin ID.
 * @returns A promise that resolves to an array of students, or null if no bin ID is stored/valid.
 */
export const fetchStudents = async (): Promise<Student[] | null> => {
    const binId = getBinId();
    if (!binId) {
        return null; // No bin has been created yet.
    }

    try {
        const response = await fetch(`https://api.jsonbin.io/v3/b/${binId}/latest`, {
            method: 'GET',
            headers: { 'X-Master-Key': API_KEY },
        });

        if (!response.ok) {
            if (response.status === 404) {
                console.warn("JSONBin: Stored bin ID not found. Clearing it.");
                clearBinId(); // The stored ID is invalid, clear it.
                return null; // Signal that we need to create a new bin.
            }
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        if (!data.record || !Array.isArray(data.record)) {
            return []; // Bin exists but is empty or has wrong format
        }
        return data.record as Student[];

    } catch (error) {
        console.error("Error fetching students from JSONBin:", error);
        throw error;
    }
};

/**
 * Updates the entire list of students in the JSONBin.io bin.
 * @param students The full array of students to save.
 */
export const updateStudents = async (students: Student[]): Promise<void> => {
    const binId = getBinId();
    if (!binId) {
        // This should not happen if initialization is correct, but as a fallback, create a new bin.
        console.warn("updateStudents called without a bin ID. Creating a new bin instead.");
        await createBin(students);
        return;
    }

    try {
        const response = await fetch(`https://api.jsonbin.io/v3/b/${binId}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify(students),
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error('JSONBin API Error:', errorData);
            throw new Error(`HTTP error! status: ${response.status} - ${errorData.message}`);
        }

        console.log("JSONBin: Data updated successfully.");

    } catch (error) {
        console.error("Error updating students in JSONBin:", error);
        throw error;
    }
};

/**
 * Orchestrates the initial data loading. Fetches data if a bin exists,
 * or creates a new bin with fallback data if not.
 * @param fallbackData The data to use when creating a new bin.
 * @returns The appropriate student data for the app.
 */
export const initializeData = async (fallbackData: Student[]): Promise<Student[]> => {
    const existingData = await fetchStudents();

    if (existingData !== null) {
        // A bin exists.
        if (existingData.length > 0) {
            return existingData; // Bin has data, return it.
        } else {
            // Bin exists but is empty. Repopulate it.
            console.log("Existing bin is empty. Repopulating with initial data.");
            await updateStudents(fallbackData);
            return fallbackData;
        }
    } else {
        // No bin ID stored, or the stored ID was invalid. Create a new bin.
        console.log("No existing bin found. Creating a new one with initial data.");
        return await createBin(fallbackData);
    }
};
