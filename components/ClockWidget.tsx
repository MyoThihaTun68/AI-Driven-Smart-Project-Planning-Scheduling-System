import React, { useState, useEffect } from 'react';
import { Clock as ClockIcon } from 'lucide-react';

const ClockWidget: React.FC = () => {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        });
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-2xl p-6 shadow-lg text-white">
            <div className="flex items-center gap-2 mb-4">
                <ClockIcon size={20} className="text-purple-200" />
                <h3 className="font-semibold text-purple-100">Current Time</h3>
            </div>

            <div className="text-center">
                <div className="text-4xl font-bold mb-2 font-mono tracking-wider">
                    {formatTime(time)}
                </div>
                <div className="text-sm text-purple-200">
                    {formatDate(time)}
                </div>
            </div>
        </div>
    );
};

export default ClockWidget;
