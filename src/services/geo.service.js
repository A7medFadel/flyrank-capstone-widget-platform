async function getFromProviderA(ip) {
  const response = await fetch(
    `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,message,country,city`,
    {
      signal: AbortSignal.timeout(3000),
    }
  );

  if (!response.ok) {
    throw new Error("Provider A failed");
  }

  const result = await response.json();

  if (result.status !== "success") {
    throw new Error(
      result.message || "Provider A failed"
    );
  }

  return {
    country: result.country || null,
    city: result.city || null,
  };
}

async function getFromProviderB(ip) {
  const response = await fetch(
    `https://ipapi.co/${encodeURIComponent(ip)}/json/`,
    {
      signal: AbortSignal.timeout(3000),
    }
  );

  if (!response.ok) {
    throw new Error("Provider B failed");
  }

  const result = await response.json();

  if (result.error) {
    throw new Error("Provider B failed");
  }

  return {
    country:
      result.country_name ||
      result.country ||
      null,

    city: result.city || null,
  };
}

async function enrichIp(ip) {
  // Localhost/private IPs don't have useful public geo data
  if (
    !ip ||
    ip === "::1" ||
    ip === "127.0.0.1"
  ) {
    return {
      country: null,
      city: null,
    };
  }

  try {
    return await getFromProviderA(ip);
  } catch (error) {
    console.log(
      "Geo Provider A failed, trying Provider B..."
    );
  }

  try {
    return await getFromProviderB(ip);
  } catch (error) {
    console.log(
      "Geo Provider B failed, continuing without geo..."
    );
  }

  return {
    country: null,
    city: null,
  };
}

module.exports = {
  enrichIp,
};