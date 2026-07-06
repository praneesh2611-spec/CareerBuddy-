import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

export default function ScoreRadar({ scores }) {
  const data = [
    { skill: 'Reasoning', value: scores.reasoning_score },
    { skill: 'Analytical', value: scores.analytical_score },
    { skill: 'Verbal', value: scores.verbal_score },
    { skill: 'Technical', value: scores.technical_score },
    { skill: 'Communication', value: scores.communication_score },
  ];

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="75%">
          <PolarGrid stroke="#26314D" />
          <PolarAngleAxis dataKey="skill" tick={{ fill: '#94A3B8', fontSize: 12 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#475569', fontSize: 10 }} />
          <Radar name="Score" dataKey="value" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.35} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
