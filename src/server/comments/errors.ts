/** Every failure a reader can meet has a stable code; the UI turns it into Persian or English. */
export type ErrorCode =
  | 'invalid_email' | 'cooldown' | 'too_many_requests' | 'mail_unavailable' | 'mail_failed'
  | 'invalid_code' | 'expired' | 'too_many_attempts' | 'invalid_credentials' | 'weak_password'
  | 'current_password_required' | 'unauthorized' | 'forbidden' | 'csrf' | 'invalid_input'
  | 'too_short' | 'too_long' | 'duplicate' | 'blocked' | 'not_found' | 'spam'
  | 'unverified' | 'invalid_token' | 'token_used' | 'username_taken' | 'invalid_username' | 'reauth_required' | 'invalid_name' | 'same_email' | 'email_required'
  | 'too_deep' | 'new_account'
  | 'not_your_turn' | 'bad_phase' | 'illegal_move' | 'nothing_to_undo' | 'must_play' | 'game_over' | 'game_closed' | 'own_game' | 'too_many_games'
  | 'verse_not_found' | 'wrong_letter' | 'verse_already_used'
  | 'already_linked' | 'cannot_unlink_last'

export class AppError extends Error {
  constructor(public code: ErrorCode, public extra: Record<string, number | string> = {}) { super(code) }
}
