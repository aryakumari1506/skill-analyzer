import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { CheckCircle, XCircle, TrendingUp, Award, Users } from 'lucide-react';
import { toast } from 'react-toastify';
import { getJobApplicants, compareJobCandidates } from '../api/api';

const CandidateComparison = ({ jobId, isDark }) => {
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidates, setSelectedCandidates] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch candidates for this job
  useEffect(() => {
    if (jobId) {
      fetchJobApplicants();
    }
  }, [jobId]);

  const fetchJobApplicants = async () => {
    try {
      const response = await getJobApplicants(jobId);
      setCandidates(response.applicants || []);
      setSelectedCandidates([]);
      setComparison(null);
    } catch (err) {
      setError('Failed to fetch candidates');
      toast.error('Failed to fetch candidates');
    }
  };

  const handleCandidateSelect = (candidateId) => {
    if (selectedCandidates.includes(candidateId)) {
      setSelectedCandidates(selectedCandidates.filter(id => id !== candidateId));
    } else {
      setSelectedCandidates([...selectedCandidates, candidateId]);
    }
  };

  const handleCompare = async () => {
    if (selectedCandidates.length < 2) {
      toast.error('Select at least 2 candidates to compare');
      return;
    }

    setLoading(true);
    try {
      const response = await compareJobCandidates(jobId, selectedCandidates);
      
      if (response && response.candidates) {
        setComparison(response);
        setError('');
        toast.success('Candidates compared successfully');
      }
    } catch (err) {
      console.error('Comparison error:', err);
      setError(err.response?.data?.msg || 'Comparison failed');
      toast.error('Failed to compare candidates');
    } finally {
      setLoading(false);
    }
  };
  
  // ...rest of component remains the same...

  const getATSScoreColor = (score) => {
    if (score >= 80) return isDark ? 'text-green-400' : 'text-green-600';
    if (score >= 60) return isDark ? 'text-yellow-400' : 'text-yellow-600';
    return isDark ? 'text-red-400' : 'text-red-600';
  };

  const getATSScoreBg = (score) => {
    if (score >= 80) return isDark ? 'bg-green-500/20' : 'bg-green-100';
    if (score >= 60) return isDark ? 'bg-yellow-500/20' : 'bg-yellow-100';
    return isDark ? 'bg-red-500/20' : 'bg-red-100';
  };

  const chartData = comparison?.candidates.map(c => ({
    name: c.name.split(' ')[0],
    ats_score: c.ats_score,
    matched_skills: c.matched_count,
    missing_skills: c.missing_count
  })) || [];

  const radarData = comparison?.candidates.map(c => ({
    name: c.name.split(' ')[0],
    ats_score: c.ats_score,
    matched_skills: (c.matched_count / (c.matched_count + c.missing_count)) * 100 || 0,
    fullMark: 100
  })) || [];

  return (
    <div className={`p-6 rounded-lg border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
      <div className="flex items-center gap-3 mb-6">
        <Users className={`w-6 h-6 ${isDark ? 'text-cyan-400' : 'text-blue-600'}`} />
        <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Compare Candidates
        </h2>
      </div>

      {/* Candidate Selection */}
      {!comparison ? (
        <div className="space-y-4">
          <div className={`p-4 rounded-lg ${isDark ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${isDark ? 'text-slate-200' : 'text-gray-700'}`}>
              Select Candidates ({selectedCandidates.length} selected)
            </h3>
            
            {candidates.length === 0 ? (
              <p className={`text-center py-8 ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                No applicants yet for this job
              </p>
            ) : (
              <div className="space-y-3">
                {candidates.map(candidate => {
                  const atsScore = parseInt(candidate.ats_score) || 0;
                  return (
                    <div
                      key={candidate.candidate_id}
                      onClick={() => handleCandidateSelect(candidate.candidate_id)}
                      className={`flex items-center p-4 rounded-lg cursor-pointer transition ${
                        selectedCandidates.includes(candidate.candidate_id)
                          ? isDark ? 'bg-cyan-500/20 border-2 border-cyan-400' : 'bg-blue-50 border-2 border-blue-400'
                          : isDark ? 'bg-slate-700 border-2 border-slate-700 hover:border-slate-600' : 'bg-gray-100 border-2 border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedCandidates.includes(candidate.candidate_id)}
                        onChange={() => {}}
                        className="w-5 h-5 cursor-pointer"
                      />
                      <div className="ml-4 flex-1">
                        <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {candidate.candidate_name}
                        </p>
                        <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
                          {candidate.candidate_email}
                        </p>
                        <div className="flex gap-2 mt-2">
                          <span className={`text-xs px-2 py-1 rounded ${isDark ? 'bg-slate-600 text-slate-200' : 'bg-gray-300 text-gray-700'}`}>
                            {candidate.matched_skills?.length || 0} matched
                          </span>
                          <span className={`text-xs px-2 py-1 rounded ${isDark ? 'bg-slate-600 text-slate-200' : 'bg-gray-300 text-gray-700'}`}>
                            {candidate.missing_skills?.length || 0} missing
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-2xl font-bold ${getATSScoreColor(atsScore)}`}>
                          {atsScore}%
                        </p>
                        <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
                          ATS Score
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {error && (
            <div className={`p-4 rounded-lg border ${isDark ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-red-50 border-red-200 text-red-600'}`}>
              {error}
            </div>
          )}

          <button
            onClick={handleCompare}
            disabled={selectedCandidates.length < 2 || loading}
            className={`w-full py-3 rounded-lg font-semibold transition-all ${
              isDark
                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600 disabled:opacity-50'
                : 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white hover:from-blue-600 hover:to-indigo-600 disabled:opacity-50'
            }`}
          >
            {loading ? 'Comparing...' : `Compare (${selectedCandidates.length})`}
          </button>
        </div>
      ) : (
        /* Comparison Results */
        <div className="space-y-8">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {comparison.comparison_metadata?.top_candidate && (
              <div className={`p-4 rounded-lg border-2 ${isDark ? 'bg-green-500/10 border-green-500/30' : 'bg-green-50 border-green-200'}`}>
                <div className="flex items-center gap-2 mb-2">
                  <Award className={`w-5 h-5 ${isDark ? 'text-green-400' : 'text-green-600'}`} />
                  <h4 className={`font-semibold ${isDark ? 'text-green-400' : 'text-green-700'}`}>
                    Top Candidate
                  </h4>
                </div>
                <p className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {comparison.comparison_metadata.top_candidate.name}
                </p>
                <p className={`text-3xl font-bold mt-2 ${getATSScoreColor(comparison.comparison_metadata.top_candidate.ats_score)}`}>
                  {comparison.comparison_metadata.top_candidate.ats_score}%
                </p>
              </div>
            )}

            <div className={`p-4 rounded-lg ${isDark ? 'bg-slate-700 border border-slate-600' : 'bg-gray-50 border border-gray-200'}`}>
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className={`w-5 h-5 ${isDark ? 'text-cyan-400' : 'text-blue-600'}`} />
                <h4 className={`font-semibold ${isDark ? 'text-slate-200' : 'text-gray-700'}`}>
                  Average ATS Score
                </h4>
              </div>
              <p className={`text-3xl font-bold ${isDark ? 'text-cyan-400' : 'text-blue-600'}`}>
                {comparison.comparison_metadata?.avg_ats_score || 0}%
              </p>
            </div>

            <div className={`p-4 rounded-lg ${isDark ? 'bg-slate-700 border border-slate-600' : 'bg-gray-50 border border-gray-200'}`}>
              <h4 className={`font-semibold mb-2 ${isDark ? 'text-slate-200' : 'text-gray-700'}`}>
                Total Candidates
              </h4>
              <p className={`text-3xl font-bold ${isDark ? 'text-slate-100' : 'text-gray-900'}`}>
                {comparison.comparison_metadata?.total_candidates || 0}
              </p>
            </div>
          </div>

          {/* ATS Score Comparison Chart */}
          <div className={`p-4 rounded-lg ${isDark ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${isDark ? 'text-slate-200' : 'text-gray-700'}`}>
              ATS Score Comparison
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#444' : '#ccc'} />
                <XAxis dataKey="name" stroke={isDark ? '#999' : '#666'} />
                <YAxis domain={[0, 100]} stroke={isDark ? '#999' : '#666'} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#1f2937' : '#fff',
                    border: `1px solid ${isDark ? '#444' : '#ccc'}`,
                    color: isDark ? '#fff' : '#000'
                  }}
                />
                <Legend />
                <Bar dataKey="ats_score" fill="#06b6d4" name="ATS Score %" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Skills Comparison Chart */}
          <div className={`p-4 rounded-lg ${isDark ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${isDark ? 'text-slate-200' : 'text-gray-700'}`}>
              Skills Match Comparison
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#444' : '#ccc'} />
                <XAxis dataKey="name" stroke={isDark ? '#999' : '#666'} />
                <YAxis stroke={isDark ? '#999' : '#666'} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#1f2937' : '#fff',
                    border: `1px solid ${isDark ? '#444' : '#ccc'}`,
                    color: isDark ? '#fff' : '#000'
                  }}
                />
                <Legend />
                <Bar dataKey="matched_skills" fill="#10b981" name="Matched Skills" radius={[8, 8, 0, 0]} />
                <Bar dataKey="missing_skills" fill="#ef4444" name="Missing Skills" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Detailed Candidate Cards */}
          <div className="space-y-4">
            <h3 className={`text-lg font-semibold ${isDark ? 'text-slate-200' : 'text-gray-700'}`}>
              Detailed Breakdown
            </h3>
            {comparison.candidates?.map((candidate, idx) => {
              const atsScore = candidate.ats_score || 0;
              return (
                <div
                  key={candidate.id}
                  className={`p-6 rounded-lg border ${isDark ? 'bg-slate-700 border-slate-600' : 'bg-gray-50 border-gray-200'}`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {idx + 1}. {candidate.name}
                        </h4>
                        {idx === 0 && (
                          <Award className="w-5 h-5 text-yellow-500" />
                        )}
                      </div>
                      <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                        {candidate.email}
                      </p>
                    </div>
                    <div className={`px-4 py-2 rounded-lg text-right ${getATSScoreBg(atsScore)}`}>
                      <p className={`text-3xl font-bold ${getATSScoreColor(atsScore)}`}>
                        {atsScore}%
                      </p>
                      <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                        ATS Score
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Matched Skills */}
                    <div>
                      <h5 className={`font-semibold mb-2 flex items-center gap-2 ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                        <CheckCircle size={18} />
                        Matched Skills ({candidate.matched_count})
                      </h5>
                      {candidate.matched_skills?.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {candidate.matched_skills.slice(0, 5).map((skill, i) => (
                            <span
                              key={i}
                              className={`px-3 py-1 rounded-full text-sm ${
                                isDark
                                  ? 'bg-green-500/20 text-green-400'
                                  : 'bg-green-100 text-green-700'
                              }`}
                            >
                              {skill}
                            </span>
                          ))}
                          {candidate.matched_skills.length > 5 && (
                            <span className={`px-3 py-1 text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                              +{candidate.matched_skills.length - 5} more
                            </span>
                          )}
                        </div>
                      ) : (
                        <p className={`text-sm italic ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
                          No matched skills
                        </p>
                      )}
                    </div>

                    {/* Missing Skills */}
                    <div>
                      <h5 className={`font-semibold mb-2 flex items-center gap-2 ${isDark ? 'text-red-400' : 'text-red-600'}`}>
                        <XCircle size={18} />
                        Missing Skills ({candidate.missing_count})
                      </h5>
                      {candidate.missing_skills?.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {candidate.missing_skills.slice(0, 5).map((skill, i) => (
                            <span
                              key={i}
                              className={`px-3 py-1 rounded-full text-sm ${
                                isDark
                                  ? 'bg-red-500/20 text-red-400'
                                  : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {skill}
                            </span>
                          ))}
                          {candidate.missing_skills.length > 5 && (
                            <span className={`px-3 py-1 text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                              +{candidate.missing_skills.length - 5} more
                            </span>
                          )}
                        </div>
                      ) : (
                        <p className={`text-sm italic ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
                          No missing skills
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => setComparison(null)}
            className={`w-full py-2 rounded-lg font-semibold transition-all ${
              isDark
                ? 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
            }`}
          >
            Compare Different Candidates
          </button>
        </div>
      )}
    </div>
  );
};

export default CandidateComparison;