import { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A28DFF', '#FF66B2'];

function App() {
  const [username, setUsername] = useState('');
  const [profile, setProfile] = useState(null);
  const [langData, setLangData] = useState([]);
  const [starData, setStarData] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchGitHubData = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setProfile(null);

    try {
      // 1. Fetch User Profile
      const userRes = await fetch(`https://api.github.com/users/${username}`);
      if (!userRes.ok) throw new Error('User not found or API rate limit exceeded');
      const userData = await userRes.json();

      // 2. Fetch User Repositories (up to 100)
      const reposRes = await fetch(`https://api.github.com/users/${username}/repos?per_page=100`);
      const reposData = await reposRes.json();

      // 3. Transform Data: Aggregate Languages
      const langCounts = reposData.reduce((acc, repo) => {
        if (repo.language) {
          acc[repo.language] = (acc[repo.language] || 0) + 1;
        }
        return acc;
      }, {});

      const formattedLangData = Object.keys(langCounts).map(key => ({
        name: key,
        value: langCounts[key]
      })).sort((a, b) => b.value - a.value); // Sort highest to lowest

      // 4. Transform Data: Top 5 Starred Repos
      const topStarred = [...reposData]
        .sort((a, b) => b.stargazers_count - a.stargazers_count)
        .slice(0, 5)
        .map(repo => ({
          name: repo.name,
          stars: repo.stargazers_count
        }));

      setProfile(userData);
      setLangData(formattedLangData);
      setStarData(topStarred);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="particles-container">
        <div className="fireflies"></div>
        <div className="fireflies fireflies2"></div>
        <div className="fireflies fireflies3"></div>
      </div>
      <h1 className="header-title">GitHub Profile Analyser</h1>
      
      <form className="search-form" onSubmit={fetchGitHubData}>
        <input 
          type="text" 
          value={username} 
          onChange={(e) => setUsername(e.target.value)} 
          required 
          placeholder="Enter GitHub username..."
          className="search-input"
        />
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Searching...' : 'Analyze'}
        </button>
      </form>

      {error && <div className="error-message">{error}</div>}

      {profile && (
        <div className="card">
          <div className="profile-header">
            {profile.avatar_url && (
              <img src={profile.avatar_url} alt={profile.login} className="profile-avatar" />
            )}
            <div className="profile-info">
              <h2>{profile.name || profile.login}</h2>
              {profile.bio && <p className="bio">{profile.bio}</p>}
              
              <div className="stats-grid">
                <div className="stat-item">
                  <span className="stat-value">{profile.followers}</span>
                  <span className="stat-label">Followers</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">{profile.following}</span>
                  <span className="stat-label">Following</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">{profile.public_repos}</span>
                  <span className="stat-label">Repos</span>
                </div>
              </div>
            </div>
          </div>

          {(langData.length > 0 || starData.length > 0) && (
            <div className="charts-grid">
              {langData.length > 0 && (
                <div className="card chart-container">
                  <h3 className="chart-title">Languages Used</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie 
                        data={langData} 
                        cx="50%" 
                        cy="50%" 
                        innerRadius={60} 
                        outerRadius={100} 
                        paddingAngle={2}
                        dataKey="value" 
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={{ stroke: '#ff6600', strokeWidth: 1 }}
                      >
                        {langData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value, name) => [value, name]} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}

              {starData.length > 0 && (
                <div className="card chart-container">
                  <h3 className="chart-title">Top Starred Repositories</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={starData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
                      <XAxis dataKey="name" axisLine={{ stroke: '#27272a', strokeWidth: 1 }} tickLine={false} tick={{fill: '#a1a1aa', fontSize: 12}} />
                      <YAxis axisLine={{ stroke: '#27272a', strokeWidth: 1 }} tickLine={false} tick={{fill: '#a1a1aa', fontSize: 12}} />
                      <Tooltip 
                        cursor={{fill: 'rgba(255, 102, 0, 0.05)'}} 
                        contentStyle={{borderRadius: '0.5rem', border: '1px solid #27272a', backgroundColor: 'rgba(20, 20, 20, 0.9)', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.5)'}} 
                      />
                      <Bar dataKey="stars" fill="#ff6600" radius={[4, 4, 0, 0]}>
                        {starData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;