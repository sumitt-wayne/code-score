// Complex example with high cyclomatic complexity
export function processUserData(user: any): string {
  if (!user) {
    return 'No user';
  }

  if (user.age < 18) {
    if (user.country === 'US') {
      if (user.state === 'CA') {
        return 'Minor in California';
      } else if (user.state === 'NY') {
        return 'Minor in New York';
      } else {
        return 'Minor in other state';
      }
    } else if (user.country === 'UK') {
      return 'Minor in UK';
    } else {
      return 'Minor in other country';
    }
  } else if (user.age >= 18 && user.age < 65) {
    if (user.isEmployed) {
      if (user.salary > 100000) {
        return 'High earning adult';
      } else if (user.salary > 50000) {
        return 'Medium earning adult';
      } else {
        return 'Low earning adult';
      }
    } else {
      return 'Unemployed adult';
    }
  } else {
    if (user.hasRetirement) {
      return 'Retired with benefits';
    } else {
      return 'Retired without benefits';
    }
  }
}

export function deeplyNestedFunction(x: number): number {
  if (x > 0) {
    if (x > 10) {
      if (x > 20) {
        if (x > 30) {
          if (x > 40) {
            return x * 5;
          }
          return x * 4;
        }
        return x * 3;
      }
      return x * 2;
    }
    return x;
  }
  return 0;
}
