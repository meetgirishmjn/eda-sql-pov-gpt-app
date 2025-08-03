import { NextRequest, NextResponse } from "next/server";

interface AskDto {
    question: string;
}
export async function POST(req: NextRequest) {
    try {
        console.log('API VER 0.1')

        const dto: AskDto = await req.json();
        if (!dto?.question?.length) {
            return NextResponse.json({ message: 'Question is empty' }, { status: 400 });
        }


        const response = await fetch(`${process.env.VANNA_API_URL}/vn/ask`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'api-key': `Bearer ${process.env.VANNA_API_KEY}`,
            },
            body: JSON.stringify(dto),
        });
        const result = await response.json();

        return NextResponse.json({
            result,
        }, { status: 200 });

    } catch (ex) {
        console.error('Error in /api/ask:', ex);
        return NextResponse.json({
            message: 'error occured',
            data: {
                ex
            }
        }, { status: 400 });
    }
}

export async function GET() {
    try {
        return NextResponse.json({
            data: [{
                publicEnv: process.env.NEXT_PUBLIC_ENV,
                versionDesc: process.env.VERSION_DESC,
            }]
        });
    } catch (error) {
        return NextResponse.json({ error });
    }
}