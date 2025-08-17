
export interface ParsedChartJson {
    data: any[];
    type?: 'BarChart';
    height?: number;
    width?: number;
    xAxis: string;
    yAxis: string;
    margin?: { top: number, right: number, left: number, bottom: number }
}
export const chartResultToJSON = (e?: string): ParsedChartJson | undefined => {
    if (!e) return;

    e = e.replaceAll("\n", "").replaceAll("\t", "");
    const jsonRegex = /```json\s*([\s\S]*?)\s*```/;
    const match = e.match(jsonRegex);

    if (match && match[1]) {
        const extractedJsonString = match[1];
        try {
            const chartJson: ParsedChartJson = JSON.parse(extractedJsonString);
            if (!chartJson?.data?.length) return;

            const xAxis = Object.keys(chartJson.data[0]).find(o => typeof chartJson.data[0][o] === 'string');
            const yAxis = Object.keys(chartJson.data[0]).find(o => typeof chartJson.data[0][o] === 'number');
            if (!xAxis || !yAxis) return;
            return {
                ...chartJson,
                xAxis,
                yAxis
            }
        } catch (error) {
            console.error("Error parsing extracted JSON:", error);
        }
    }
    // try {
    //     const firstMatch = e.replaceAll("\n", "").replaceAll("\t", "").match(/\[(.*?)\]/)?.[0]
    //     if (firstMatch) {
    //         return JSON.parse(firstMatch)
    //     }

    // } catch (e) {
    //     console.error('chartResultToJSON', e)
    // }
    return;
}