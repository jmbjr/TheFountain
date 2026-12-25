// Only requirement_refs drives execution here. Never silently skip another rule.
const loadFields = new Set([
  'requirement_refs', 'name', 'description', 'tags', 'source_ref', 'authority', 'assumptions'
]);

export function resolveLoad(mission, document) {
  const rules = document?.rules;
  const action = rules?.actions?.[mission?.loadAction];
  if (!action || Object.keys(action).some(field => !loadFields.has(field))) {
    throw new Error('Unsupported loading action');
  }
  const refs = action.requirement_refs;
  const requirement = rules?.requirements?.[refs?.[0]];
  const condition = requirement?.condition;
  const resource = rules?.resources?.[condition?.left?.ref];
  if (mission?.id !== 'first-delivery' || mission.version !== '1' || document?.game_id !== 'spacetraders' ||
      document.document_id !== 'spacetraders.first-delivery' || document.dodge_version !== '0.2.1' ||
      document.sources?.mission?.version !== mission.version || mission.loadAction !== 'load-ore' ||
      !Array.isArray(refs) || refs.length !== 1 || typeof refs[0] !== 'string' ||
      requirement?.category !== 'capacity' || condition?.op !== 'gte' ||
      condition.left?.ref !== 'free-slots' || condition.left.subject?.relative !== 'current-actor' ||
      resource?.kind !== 'capacity' || resource.owner_scope !== 'actor' ||
      resource.persistence_scope !== 'scenario' || resource.value_type !== 'integer' ||
      resource.minimum !== 0 || !Number.isSafeInteger(condition.right) || condition.right <= 0) {
    throw new Error('Unsupported loading requirement');
  }
  return {requirement: refs[0], units: condition.right};
}

export function loadingDecision({units, requirement}, free) {
  if (free == null) return {requirement, status: 'Unknown', reason: 'Free space is unknown.'};
  const fits = free >= units;
  return {
    requirement, status: fits ? 'Ready' : 'Blocked',
    reason: fits ? `${units} ore fit in ${free} free slots.`
      : `Only ${free} free slots. Carrying ${units} ore in one trip needs ${units - free} more. Choose another ship.`
  };
}
