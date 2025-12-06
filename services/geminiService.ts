import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, ChartType, AIQueryResponse } from '../types';

const getClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API Key not found");
    return new GoogleGenAI({ apiKey });
};

export const analyzeData = async (dataSample: any): Promise<AnalysisResult> => {
    const ai = getClient();
    
    // Define the schema for structured JSON output
    const schema = {
        type: Type.OBJECT,
        properties: {
            summary: { type: Type.STRING, description: "A comprehensive summary of what the dataset represents." },
            keyMetrics: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        label: { type: Type.STRING },
                        value: { type: Type.STRING },
                        trend: { type: Type.STRING, enum: ["up", "down", "neutral"] },
                        trendValue: { type: Type.STRING, description: "e.g. +5%" }
                    }
                }
            },
            insights: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of deep textual insights, anomalies, or trends found in the data."
            },
            charts: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        id: { type: Type.STRING },
                        title: { type: Type.STRING },
                        description: { type: Type.STRING },
                        type: { type: Type.STRING, enum: ["bar", "line", "area", "pie", "scatter"] },
                        xAxisKey: { type: Type.STRING, description: "The key in the data to use for the X Axis (categorical usually)" },
                        yAxisKey: { type: Type.STRING, description: "The key in the data to use for the Y Axis (numerical)" },
                        color: { type: Type.STRING, description: "Hex color code suggestion" }
                    },
                    required: ["title", "type", "xAxisKey", "yAxisKey"]
                }
            }
        },
        required: ["summary", "keyMetrics", "insights", "charts"]
    };

    const prompt = `
    You are a world-class data scientist. Analyze the following dataset sample (first ${dataSample.sampleRows.length} rows of ${dataSample.totalRows} total).
    
    Dataset Metadata:
    ${JSON.stringify(dataSample.columns)}

    Dataset Sample:
    ${JSON.stringify(dataSample.sampleRows)}

    Goal:
    1. Understand the data structure and content.
    2. Identify 3-5 key metrics (e.g., Total Revenue, Average Score, etc.) that give a quick snapshot.
    3. Generate 3-5 deep insights about trends, outliers, or distributions.
    4. Suggest 4-6 visualizations that would best represent the data. 
       - For 'bar', 'line', 'area': xAxisKey should be categorical/time, yAxisKey should be numerical.
       - For 'pie': xAxisKey is the category, yAxisKey is the value size.
       - Ensure the keys match the dataset column names exactly.

    Return the response in valid JSON format.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: schema,
                temperature: 0.4 // Lower temperature for more analytical/consistent results
            }
        });

        const text = response.text;
        if (!text) throw new Error("No response from AI");
        
        return JSON.parse(text) as AnalysisResult;
    } catch (error) {
        console.error("Gemini Analysis Error:", error);
        throw new Error("Failed to analyze data with Gemini.");
    }
};

export const processDataQuery = async (
    dataSample: any, 
    userQuery: string
): Promise<AIQueryResponse> => {
    const ai = getClient();

    const schema = {
        type: Type.OBJECT,
        properties: {
            type: { type: Type.STRING, enum: ["explanation", "modification"], description: "Whether the user is asking for info (explanation) or to change/clean data (modification)." },
            content: { type: Type.STRING, description: "The answer to the question OR a success message for modification." },
            actionType: { type: Type.STRING, enum: ["filter"], description: "If modification, what kind? Currently only 'filter' (keeping rows that match) is supported." },
            code: { type: Type.STRING, description: "If modification, provide a JavaScript boolean expression string that represents the row to KEEP. The row object is named 'row'. Example: row['Age'] > 18" }
        },
        required: ["type", "content"]
    };

    const prompt = `
    You are a data assistant helping a user with a dataset.
    
    Dataset Columns: ${JSON.stringify(dataSample.columns.map((c: any) => c.name))}
    Sample Data (First 3 rows): ${JSON.stringify(dataSample.sampleRows.slice(0, 3))}

    User Query: "${userQuery}"

    Instructions:
    1. If the user asks a question about the data (e.g., "What is the max value?", "Why is X high?"), set 'type' to "explanation" and answer it based on the schema and sample.
    2. If the user asks to CLEAN, REMOVE, or FILTER data (e.g., "Remove rows where Age is empty", "Keep only Status Active"), set 'type' to "modification".
       - Set 'actionType' to "filter".
       - In the 'code' field, write a SAFE JavaScript boolean expression that returns TRUE for rows to KEEP and FALSE for rows to REMOVE.
       - The variable name for the data row is 'row'.
       - Access columns exactly as they appear in the column list.
       - Example: "row['Status'] === 'Active'" or "row['Age'] != null"
    
    Response must be JSON.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: schema,
            }
        });

        const text = response.text;
        if (!text) throw new Error("No response from AI");

        return JSON.parse(text) as AIQueryResponse;
    } catch (error) {
        console.error("Gemini Query Error:", error);
        throw new Error("Failed to process your request.");
    }
};