import Badge from './Badge';
import { STATUS_STYLES, SCORE_STYLES } from '../../utils/constants';
export const StatusBadge = ({ status }) => <Badge className={STATUS_STYLES[status]}>{status}</Badge>;
export const ScoreBadge = ({ score }) => <Badge className={SCORE_STYLES[score]}>{score}</Badge>;
