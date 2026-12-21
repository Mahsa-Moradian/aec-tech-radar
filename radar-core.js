(function(root, factory){
  const core = factory();
  if (typeof module === 'object' && module.exports) module.exports = core;
  if (root) root.RadarCore = core;
})(typeof globalThis !== 'undefined' ? globalThis : this, function(){
  const MAT = {Standard:3, Established:3, Emerging:2, Experimental:0};
  const EFF = {Low:0, Medium:1, High:2};
  const METHOD_CATEGORIES = new Set(['Standards & methods','Regulation','openBIM','Data management']);

  function verdict(score){
    return score >= 18 ? 'Learn now' : score >= 13 ? 'Learn later' : score >= 7 ? 'Watch' : 'Ignore';
  }

  function scoreTopic(topic, roleKey){
    const roleValue = topic.w[roleKey];
    const score = 2 * roleValue + 2 * topic.demand + MAT[topic.maturity] - EFF[topic.effort];
    return {...topic, rv:roleValue, score, v:verdict(score)};
  }

  function scored(topics, roleKey){
    return topics.map(topic => scoreTopic(topic, roleKey))
      .sort((a,b) => b.score - a.score || EFF[a.effort] - EFF[b.effort]);
  }

  function roadmap(list, state){
    const used = new Set(), phases = [];
    const ok = (topic, index) =>
      topic.score >= 13 &&
      !used.has(topic.id) &&
      !(state.level === 'junior' && index < 2 && topic.effort === 'High');
    const pinned = state.goal === 'cert' ? ['uni11337','iso19650'] : [];

    for (let index = 0; index < 3; index++){
      const method = list.find(topic => pinned[index] === topic.id && ok(topic,index)) ||
        list.find(topic => METHOD_CATEGORIES.has(topic.cat) && ok(topic,index));
      if (method) used.add(method.id);
      const skill = list.find(topic => !METHOD_CATEGORIES.has(topic.cat) && ok(topic,index));
      if (skill) used.add(skill.id);
      phases.push({m:method, s:skill});
    }
    return phases;
  }

  return {MAT, EFF, METHOD_CATEGORIES, verdict, scoreTopic, scored, roadmap};
});
