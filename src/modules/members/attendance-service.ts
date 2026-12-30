/**
 * Youth Worship Attendance & Leaderboard Service
 * Tracks attendance per worship service and provides personal + leaderboard stats
 * to encourage faithful participation in Pemuda GMIM worship.
 */

export interface AttendanceRecord {
  id: string;
  memberId: string;
  memberName: string;
  serviceDate: string;
  serviceName: string;
  location: string;
  recordedBy: string;
  createdAt: string;
}

const globalAttendance = globalThis as unknown as {
  __cfYouthAttendance?: AttendanceRecord[];
};

const attendanceStore: AttendanceRecord[] = globalAttendance.__cfYouthAttendance ?? [];
globalAttendance.__cfYouthAttendance = attendanceStore;

export class AttendanceService {
  static recordAttendance(input: {
    memberId: string;
    memberName: string;
    serviceDate: string;
    serviceName: string;
    location: string;
    recordedBy: string;
  }): AttendanceRecord {
    const rec: AttendanceRecord = {
      id: `HDR-${Date.now().toString().slice(-6)}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
      memberId: input.memberId,
      memberName: input.memberName.trim(),
      serviceDate: input.serviceDate,
      serviceName: input.serviceName.trim(),
      location: input.location.trim(),
      recordedBy: input.recordedBy,
      createdAt: new Date().toISOString(),
    };
    attendanceStore.unshift(rec);
    return rec;
  }

  static getLeaderboard(limit = 10): Array<{
    memberId: string;
    memberName: string;
    totalPresent: number;
    lastAttendedDate: string;
  }> {
    const map = new Map<
      string,
      { memberId: string; memberName: string; totalPresent: number; lastAttendedDate: string }
    >();

    for (const r of attendanceStore) {
      const cur = map.get(r.memberId);
      if (!cur) {
        map.set(r.memberId, {
          memberId: r.memberId,
          memberName: r.memberName,
          totalPresent: 1,
          lastAttendedDate: r.serviceDate,
        });
      } else {
        cur.totalPresent += 1;
        if (r.serviceDate > cur.lastAttendedDate) {
          cur.lastAttendedDate = r.serviceDate;
        }
      }
    }

    return Array.from(map.values())
      .sort((a, b) => b.totalPresent - a.totalPresent)
      .slice(0, limit);
  }

  static getMemberStats(memberId: string) {
    const records = attendanceStore.filter((r) => r.memberId === memberId);
    const leaderboard = this.getLeaderboard(100);
    const rankIndex = leaderboard.findIndex((l) => l.memberId === memberId);
    return {
      totalPresent: records.length,
      rank: rankIndex >= 0 ? rankIndex + 1 : null,
      totalParticipants: leaderboard.length,
      recentRecords: records.slice(0, 10),
    };
  }

  static _clearForTest(): void {
    attendanceStore.length = 0;
  }
}
