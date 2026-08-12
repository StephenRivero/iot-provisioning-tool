/**
 * state.js - Finite State Machine (FSM) for IoT Device Provisioning
 * 
 * PURE LOGIC ONLY:
 * - Zero DOM references or browser API calls.
 * - Single source of truth for valid status names and legal state transitions.
 * 
 * Transitions Overview:
 * unplaced ---> placed ---> provisioning ---> provisioned
 *                 |               |
 *                 v               v
 *              unplaced         error ---> provisioning (retry)
 *                                 |
 *                                 v
 *                              unplaced (decommission)
 * 
 * Unit Examples:
 * - Legal:   getNextState('unplaced', 'PLACE')           => 'placed'
 * - Legal:   getNextState('placed', 'START_PROVISION')   => 'provisioning'
 * - Legal:   getNextState('provisioning', 'PROVISION_SUCCESS') => 'provisioned'
 * - Legal:   getNextState('provisioning', 'PROVISION_FAIL')    => 'error'
 * - Legal:   getNextState('error', 'START_PROVISION')    => 'provisioning' (retry)
 * - Illegal: getNextState('unplaced', 'START_PROVISION') => null (invalid transition)
 * - Illegal: getNextState('provisioned', 'PROVISION_FAIL') => null (already terminal success)
 */

export const STATUS = Object.freeze({
  UNPLACED: 'unplaced',
  PLACED: 'placed',
  PROVISIONING: 'provisioning',
  PROVISIONED: 'provisioned',
  ERROR: 'error'
});

export const ACTION = Object.freeze({
  PLACE: 'PLACE',
  START_PROVISION: 'START_PROVISION',
  PROVISION_SUCCESS: 'PROVISION_SUCCESS',
  PROVISION_FAIL: 'PROVISION_FAIL',
  REMOVE: 'REMOVE'
});

/**
 * Transition rules map: currentState -> { action: nextState }
 */
const TRANSITION_TABLE = Object.freeze({
  [STATUS.UNPLACED]: {
    [ACTION.PLACE]: STATUS.PLACED
  },
  [STATUS.PLACED]: {
    [ACTION.START_PROVISION]: STATUS.PROVISIONING,
    [ACTION.REMOVE]: STATUS.UNPLACED
  },
  [STATUS.PROVISIONING]: {
    [ACTION.PROVISION_SUCCESS]: STATUS.PROVISIONED,
    [ACTION.PROVISION_FAIL]: STATUS.ERROR
  },
  [STATUS.PROVISIONED]: {
    [ACTION.REMOVE]: STATUS.UNPLACED
  },
  [STATUS.ERROR]: {
    [ACTION.START_PROVISION]: STATUS.PROVISIONING,
    [ACTION.REMOVE]: STATUS.UNPLACED
  }
});

/**
 * Check if a state transition is legal according to FSM rules.
 * @param {string} currentStatus 
 * @param {string} targetStatus 
 * @returns {boolean}
 */
export function canTransition(currentStatus, targetStatus) {
  if (!currentStatus || !targetStatus) return false;
  
  const possibleTransitions = TRANSITION_TABLE[currentStatus];
  if (!possibleTransitions) return false;

  return Object.values(possibleTransitions).includes(targetStatus);
}

/**
 * Determine the next legal state given a current state and action.
 * Returns null if the transition is illegal.
 * @param {string} currentStatus 
 * @param {string} action 
 * @returns {string|null}
 */
export function getNextState(currentStatus, action) {
  const transitions = TRANSITION_TABLE[currentStatus];
  if (!transitions) return null;

  return transitions[action] || null;
}
